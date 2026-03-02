from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Dict, List, Optional
import pandas as pd

app = FastAPI(title="IA Projection API", version="2.0.0")


class SeriePoint(BaseModel):
    ds: str   # "YYYY-01-01"
    y: float


class PredictRequest(BaseModel):
    # Modèle à utiliser
    modelType: str = Field(default="PROPHET", description="PROPHET | STATSMODELS")

    # Série historique à projeter
    y: List[SeriePoint]

    # Facteurs (valeurs historiques alignées sur y)
    exogenous: Optional[Dict[str, List[SeriePoint]]] = None

    # Nombre d'années futures à prédire (recommandé: envoyé depuis Quarkus)
    horizon: int = Field(default=5, ge=1, le=30)

    # Hypothèses futures des facteurs (si l'analyste les saisit)
    # Exemple:
    # futureExogenous: {
    #   "PLUVIO": [{"ds":"2026-01-01","y":12.0}, {"ds":"2027-01-01","y":11.5}]
    # }
    futureExogenous: Optional[Dict[str, List[SeriePoint]]] = None


class ForecastPoint(BaseModel):
    ds: str
    yhat: float
    fiabilite: Optional[float] = None  # pourcentage 0..100
    observations: Optional[str] = None


class PredictResponse(BaseModel):
    forecast: List[ForecastPoint]


@app.get("/ping")
def ping():
    return {"status": "ok"}


def to_dataframe(points: List[SeriePoint], column_name: str) -> pd.DataFrame:
    rows = []
    for p in points:
        rows.append({"ds": p.ds, column_name: p.y})
    df = pd.DataFrame(rows)
    df["ds"] = pd.to_datetime(df["ds"])
    df = df.sort_values("ds")
    return df


def merge_exogenous(dfy: pd.DataFrame, exo: Optional[Dict[str, List[SeriePoint]]]) -> pd.DataFrame:
    if exo is None:
        return dfy

    df = dfy.copy()
    for name, serie in exo.items():
        dfx = to_dataframe(serie, name)
        df = df.merge(dfx, on="ds", how="left")

    # Remplissage simple des valeurs manquantes
    df = df.sort_values("ds")
    df = df.fillna(method="ffill")
    df = df.fillna(0.0)
    return df


def build_future_dataframe(last_date: pd.Timestamp, horizon: int) -> pd.DataFrame:
    future_dates = []
    for i in range(1, horizon + 1):
        future_dates.append(pd.Timestamp(year=last_date.year + i, month=1, day=1))
    return pd.DataFrame({"ds": future_dates})


def apply_future_exogenous(future: pd.DataFrame,
                           train: pd.DataFrame,
                           regressor_cols: List[str],
                           future_exo: Optional[Dict[str, List[SeriePoint]]]) -> pd.DataFrame:
    # Si l'utilisateur fournit des hypothèses futures, on les utilise.
    # Sinon, on prolonge la dernière valeur connue (simple).
    if len(regressor_cols) == 0:
        return future

    if future_exo is None:
        last_row = train.sort_values("ds").iloc[-1]
        for col in regressor_cols:
            future[col] = float(last_row[col])
        return future

    # Construire une table "ds + colonnes facteurs" à partir des hypothèses futures
    merged = future.copy()
    merged["ds"] = pd.to_datetime(merged["ds"])

    for col in regressor_cols:
        # par défaut: dernière valeur
        last_value = float(train.sort_values("ds").iloc[-1][col])
        merged[col] = last_value

        if col in future_exo:
            df_col = to_dataframe(future_exo[col], col)
            merged = merged.merge(df_col, on="ds", how="left", suffixes=("", "_new"))

            # si on a une valeur future (col_new), elle remplace col
            if col + "_new" in merged.columns:
                merged[col] = merged[col + "_new"].fillna(merged[col])
                merged = merged.drop(columns=[col + "_new"])

    merged = merged.sort_values("ds").fillna(method="ffill").fillna(0.0)
    return merged

import traceback
import logging
logging.basicConfig(level=logging.INFO)
@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    try:
        if req.y is None or len(req.y) < 3:
            raise HTTPException(status_code=400, detail="Série y insuffisante (min 3 points)")

        model_type = (req.modelType or "PROPHET").upper().strip()

        dfy = to_dataframe(req.y, "y")
        df = merge_exogenous(dfy, req.exogenous)

        horizon = int(req.horizon)
        last_date = df["ds"].max()
        future = build_future_dataframe(last_date, horizon)

        # Colonnes des facteurs
        regressor_cols = []
        for c in df.columns:
            if c != "ds" and c != "y":
                regressor_cols.append(c)

        logging.info(f"[PREDICT] model={model_type}, y_size={len(req.y)}, exogenous={'YES ('+str(len(req.exogenous))+' factors)' if req.exogenous else 'NONE'}, futureExo={'YES' if req.futureExogenous else 'NONE'}, regressor_cols={regressor_cols}")
        if req.exogenous:
            for name, vals in req.exogenous.items():
                logging.info(f"  [EXO] {name}: {len(vals)} points")
        if req.futureExogenous:
            for name, vals in req.futureExogenous.items():
                logging.info(f"  [FUTURE_EXO] {name}: {len(vals)} points")

        if model_type == "PROPHET":
            try:
                from prophet import Prophet
            except Exception as e:
                raise HTTPException(status_code=500, detail="Prophet non disponible: " + str(e))

            train = df.copy()
            model = Prophet()

            for col in regressor_cols:
                model.add_regressor(col)

            model.fit(train)

            future2 = apply_future_exogenous(future, train, regressor_cols, req.futureExogenous)

            fc = model.predict(future2)

            out = []
            for i in range(0, len(fc)):
                ds = str(fc["ds"].iloc[i].date())
                yhat = float(fc["yhat"].iloc[i])
                
                # ---- CALCUL FIABILITÉ ESTIMÉE (%) ----
                lower = float(fc["yhat_lower"].iloc[i])
                upper = float(fc["yhat_upper"].iloc[i])
                if yhat != 0:
                    fiabilite = (1 - (upper - lower) / abs(yhat)) * 100
                    fiabilite = max(0.0, min(100.0, fiabilite))
                    fiabilite = round(fiabilite, 2)
                else:
                    fiabilite = None
                
                # ---- GRATION OBSERVATIONS ----
                obs_list = []
                if fiabilite is not None:
                    if fiabilite >= 80:
                        obs_list.append("Fiabilité élevée")
                    elif fiabilite < 50:
                        obs_list.append("Fiabilité faible")
                
                # Tendance par rapport à l'année précédente
                if i > 0:
                    prev_yhat = float(fc["yhat"].iloc[i-1])
                    if prev_yhat != 0:
                        variation = ((yhat - prev_yhat) / abs(prev_yhat)) * 100
                        if variation > 5:
                            obs_list.append(f"Hausse prévue (+{round(variation, 1)}%)")
                        elif variation < -5:
                            obs_list.append(f"Baisse prévue ({round(variation, 1)}%)")
                
                observations = " - ".join(obs_list) if obs_list else None

                out.append(ForecastPoint(ds=ds, yhat=yhat, fiabilite=fiabilite, observations=observations))

            return PredictResponse(forecast=out)

        if model_type == "STATSMODELS":
            try:
                import statsmodels.api as sm
                import numpy as np
            except Exception as e:
                raise HTTPException(status_code=500, detail="statsmodels non disponible: " + str(e))

            y = df["y"].astype(float).values
            last_y = float(y[-1])
            n_obs = len(y)

            # ---- Limiter le nombre de variables exogènes ----
            # Règle: max n_obs/4 variables pour éviter le sur-ajustement
            max_exog = max(1, n_obs // 4)
            active_regressors = regressor_cols[:max_exog]
            if len(regressor_cols) > max_exog:
                logging.warning(f"[SARIMAX] Trop de variables exogènes ({len(regressor_cols)}) pour {n_obs} points. Limité à {max_exog}: {active_regressors}")

            # ---- Normalisation des données exogènes ----
            exog = None
            exog_means = None
            exog_stds = None
            has_factors = len(active_regressors) > 0

            if has_factors:
                raw_exog = df[active_regressors].astype(float).values
                exog_means = np.mean(raw_exog, axis=0)
                exog_stds = np.std(raw_exog, axis=0)
                exog_stds[exog_stds == 0] = 1.0  # Éviter division par zéro
                exog = (raw_exog - exog_means) / exog_stds

            # ---- SARIMAX UNIFIÉ avec ordre adaptatif ----
            # Sans facteurs: (0,1,0) = drift linéaire (projection linéaire réaliste)
            # Avec facteurs: (1,1,1) = ARIMAX (capture les corrélations avec facteurs)
            if has_factors:
                order = (1, 1, 1)
                model_label = f"SARIMAX(1,1,1) + {len(active_regressors)} facteur(s)"
            else:
                order = (0, 1, 0)
                model_label = "SARIMAX(0,1,0) drift linéaire"

            logging.info(f"[SARIMAX] Modèle: {model_label}, {n_obs} observations")

            # ---- Préparer les données futures exogènes ----
            exog_future = None
            if has_factors:
                train = df.copy()
                future2 = apply_future_exogenous(future, train, active_regressors, req.futureExogenous)
                exog_future_raw = future2[active_regressors].astype(float).values
                exog_future = (exog_future_raw - exog_means) / exog_stds

            # ---- Fit et prédiction ----
            forecast_ok = False
            mean = None
            conf_int = None
            fallback_note = None

            try:
                model = sm.tsa.SARIMAX(
                    y,
                    order=order,
                    seasonal_order=(0, 0, 0, 0),
                    trend='c',
                    exog=exog,
                    enforce_stationarity=False,
                    enforce_invertibility=False,
                )
                res = model.fit(disp=False)
                forecast_res = res.get_forecast(steps=horizon, exog=exog_future)
                mean = forecast_res.predicted_mean
                conf_int = forecast_res.conf_int(alpha=0.2)

                # ---- Sanity check ----
                all_reasonable = True
                for i in range(horizon):
                    val = float(mean[i])
                    if last_y > 0 and (val < 0 or val > last_y * 5 or val < last_y * 0.1):
                        all_reasonable = False
                        break
                    if last_y < 0 and (val > 0 or abs(val) > abs(last_y) * 5):
                        all_reasonable = False
                        break

                if all_reasonable:
                    forecast_ok = True
                    logging.info(f"[SARIMAX] Prédictions raisonnables ✓")
                else:
                    logging.warning(f"[SARIMAX] Divergence détectée avec {model_label}")
                    for i in range(min(horizon, 3)):
                        logging.warning(f"  Année {i+1}: {float(mean[i]):,.0f} vs dernière: {last_y:,.0f}")

            except Exception as err:
                logging.warning(f"[SARIMAX] Erreur {model_label}: {err}")

            # ---- Fallback: SARIMAX(0,1,0) sans facteurs si divergence ----
            if not forecast_ok:
                fallback_note = "Facteurs ignorés (modèle instable)" if has_factors else None
                logging.info(f"[FALLBACK] SARIMAX(0,1,0) drift linéaire")
                try:
                    model_fb = sm.tsa.SARIMAX(
                        y,
                        order=(0, 1, 0),
                        seasonal_order=(0, 0, 0, 0),
                        trend='c',
                        enforce_stationarity=False,
                        enforce_invertibility=False,
                    )
                    res_fb = model_fb.fit(disp=False)
                    forecast_fb = res_fb.get_forecast(steps=horizon)
                    mean = forecast_fb.predicted_mean
                    conf_int = forecast_fb.conf_int(alpha=0.2)
                    forecast_ok = True
                except Exception as fb_err:
                    raise HTTPException(status_code=500, detail=f"Tous les modèles ont échoué: {fb_err}")

            # ---- Construire la réponse ----
            out = []
            for i in range(horizon):
                yhat = float(mean[i])

                if hasattr(conf_int, "iloc"):
                    lower = float(conf_int.iloc[i, 0])
                    upper = float(conf_int.iloc[i, 1])
                else:
                    lower = float(conf_int[i, 0])
                    upper = float(conf_int[i, 1])

                if yhat != 0:
                    fiabilite = (1 - (upper - lower) / abs(yhat)) * 100
                    fiabilite = max(0.0, min(100.0, fiabilite))
                    fiabilite = round(fiabilite, 2)
                else:
                    fiabilite = None

                obs_list = []
                if fallback_note:
                    obs_list.append(fallback_note)
                if fiabilite is not None and fiabilite < 50:
                    obs_list.append("Incertain")

                if i > 0:
                    prev_yhat = float(mean[i - 1])
                else:
                    prev_yhat = float(y[-1])

                if prev_yhat != 0:
                    var = ((yhat - prev_yhat) / abs(prev_yhat)) * 100
                    if var > 5:
                        obs_list.append(f"Hausse (+{round(var, 1)}%)")
                    elif var < -5:
                        obs_list.append(f"Baisse ({round(var, 1)}%)")

                observations = " - ".join(obs_list) if obs_list else None

                out.append(ForecastPoint(
                    ds=str(pd.to_datetime(future["ds"].iloc[i]).date()),
                    yhat=round(yhat, 2),
                    fiabilite=fiabilite,
                    observations=observations
                ))

            return PredictResponse(forecast=out)


        raise HTTPException(status_code=400, detail="modelType doit être PROPHET ou STATSMODELS")
    except Exception as e:
        # 🔥 LOG COMPLET
        logging.error("Erreur IA /predict")
        logging.error(traceback.format_exc())

        # 🔥 RENVOYER LE MESSAGE À QUARKUS
        raise HTTPException(status_code=500, detail=str(e))