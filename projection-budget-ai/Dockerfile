FROM python:3.11-slim

RUN apt-get update && apt-get install -y --no-install-recommends     build-essential gcc g++     && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Pré-installe CmdStan pour Prophet
RUN python -c "from cmdstanpy import install_cmdstan; install_cmdstan(cores=2, version='2.35.0')"

COPY main.py .
EXPOSE 8010
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8010"]
