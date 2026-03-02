import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Password } from 'primereact/password';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Tag } from 'primereact/tag';
import api from '../service/api';
import { useLanguage } from '../context/LanguageContext';
import { exportToExcel } from '../service/ExcelExportService';

interface Utilisateur {
    id?: string;
    nom: string;
    prenoms: string;
    email: string;
    password?: string;
    role: string;
    regieId?: string | null;
    createdAt?: string;
}

interface Regie {
    id: string;
    code: string;
    libelle: string;
}



export default function UtilisateurPage() {
    const emptyItem: Utilisateur = { nom: '', prenoms: '', email: '', password: '', role: 'ANALYSTE_REGIE', regieId: null };
    const [items, setItems] = useState<Utilisateur[]>([]);
    const [visible, setVisible] = useState(false);
    const [item, setItem] = useState<Utilisateur>(emptyItem);
    const [submitted, setSubmitted] = useState(false);
    const [globalFilter, setGlobalFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [regies, setRegies] = useState<Regie[]>([]);
    const toast = useRef<Toast>(null);
    const { t } = useLanguage();

    const roleOptions = [
        { label: t('roleAdmin'), value: 'ADMINISTRATEUR' },
        { label: t('roleCentralAgent'), value: 'AGENT_CENTRAL' },
        { label: t('analysteRegie'), value: 'ANALYSTE_REGIE' }
    ];

    useEffect(() => {
        loadData();
        loadRegies();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/utilisateurs');
            setItems(response.data);
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: t('unableToLoadData'), life: 3000 });
        } finally {
            setLoading(false);
        }
    };

    const loadRegies = async () => {
        try {
            const response = await api.get('/admin/regies');
            setRegies(response.data);
        } catch (err) {
            console.error('Erreur lors du chargement des régies:', err);
        }
    };

    const openNew = () => {
        setItem(emptyItem);
        setSubmitted(false);
        setVisible(true);
    };

    const hideDialog = () => { setSubmitted(false); setVisible(false); };

    const validatePassword = (pwd: string): string | null => {
        if (pwd.length < 8) return t('passwordMinLength');
        if (!/[A-Z]/.test(pwd)) return t('passwordNeedUppercase');
        if (!/[a-z]/.test(pwd)) return t('passwordNeedLowercase');
        if (!/[0-9]/.test(pwd)) return t('passwordNeedDigit');
        return null;
    };

    const saveItem = async () => {
        setSubmitted(true);
        if (item.nom.trim() && item.email.trim() && item.role) {
            // Pour création, le password est requis
            if (!item.id && !item.password?.trim()) {
                toast.current?.show({ severity: 'warn', summary: t('warning'), detail: t('passwordRequiredForNew'), life: 3000 });
                return;
            }
            // Valider le mot de passe
            if (item.password && item.password.trim()) {
                const pwdError = validatePassword(item.password);
                if (pwdError) {
                    toast.current?.show({ severity: 'warn', summary: t('passwordInvalid'), detail: pwdError, life: 4000 });
                    return;
                }
            }
            // Si ANALYSTE_REGIE, la régie est requise
            if (item.role === 'ANALYSTE_REGIE' && !item.regieId) {
                toast.current?.show({ severity: 'warn', summary: t('warning'), detail: t('agencyRequiredMsg'), life: 3000 });
                return;
            }
            try {
                if (item.id) {
                    await api.put(`/admin/utilisateurs/${item.id}`, item);
                    // Si rôle ANALYSTE_REGIE, assigner la régie
                    if (item.role === 'ANALYSTE_REGIE' && item.regieId) {
                        await api.put(`/projection/assigner-regie`, null, {
                            params: { utilisateurId: item.id, regieId: item.regieId }
                        });
                    }
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('userUpdated'), life: 3000 });
                } else {
                    const res = await api.post('/admin/utilisateurs', item);
                    // Si rôle ANALYSTE_REGIE, assigner la régie
                    if (item.role === 'ANALYSTE_REGIE' && item.regieId && res.data?.id) {
                        await api.put(`/projection/assigner-regie`, null, {
                            params: { utilisateurId: res.data.id, regieId: item.regieId }
                        });
                    }
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('userCreated'), life: 3000 });
                }
                setVisible(false);
                setItem(emptyItem);
                loadData();
            } catch (error: any) {
                const detail = error.response?.data?.message || t('saveError');
                toast.current?.show({ severity: 'error', summary: t('error'), detail, life: 3000 });
            }
        }
    };

    const editItem = (rowData: Utilisateur) => {
        setItem({ ...rowData, password: '' }); // Ne pas afficher l'ancien password
        setVisible(true);
    };

    const confirmDelete = (rowData: Utilisateur) => {
        confirmDialog({
            message: `${t('deleteConfirmGeneric')} "${rowData.nom} ${rowData.prenoms}" ?`,
            header: t('confirmation'),
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: t('yes'),
            rejectLabel: t('no'),
            acceptClassName: 'p-button-danger',
            accept: async () => {
                try {
                    await api.delete(`/admin/utilisateurs/${rowData.id}`);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('userDeleted'), life: 3000 });
                    loadData();
                } catch (error) {
                    toast.current?.show({ severity: 'error', summary: t('error'), detail: t('deleteFailed'), life: 3000 });
                }
            }
        });
    };

    const roleBodyTemplate = (rowData: Utilisateur) => {
        const severity = rowData.role === 'ADMINISTRATEUR' ? 'danger' : rowData.role === 'AGENT_CENTRAL' ? 'warning' : 'info';
        const label = roleOptions.find(r => r.value === rowData.role)?.label || rowData.role;
        return <Tag value={label} severity={severity} />;
    };

    const actionBodyTemplate = (rowData: Utilisateur) => (
        <div className="flex gap-2">
            <Button icon="pi pi-pencil" rounded text onClick={() => editItem(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
            <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => confirmDelete(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
        </div>
    );

    const exportColumns = [
        { field: 'nom', header: 'Nom' },
        { field: 'prenoms', header: t('firstNamesColumn') },
        { field: 'email', header: 'Email' },
        { field: 'role', header: t('roleColumn') }
    ];

    const handleExport = () => {
        const exportData = items.map(item => ({
            ...item,
            role: roleOptions.find(r => r.value === item.role)?.label || item.role
        }));
        exportToExcel(exportData, exportColumns, 'utilisateurs');
        toast.current?.show({ severity: 'success', summary: t('export'), detail: t('dataExported'), life: 3000 });
    };

    const header = (
        <div className="flex justify-content-between align-items-center">
            <h2 className="m-0 text-2xl"><i className="pi pi-users mr-2" style={{ fontSize: '1.5rem' }}></i>{t('usersTitle')}</h2>
            <div className="flex gap-3 align-items-center">
                <div className="p-inputgroup" style={{ maxWidth: '300px' }}>
                    <span className="p-inputgroup-addon">
                        <i className="pi pi-search" />
                    </span>
                    <InputText value={globalFilter} onChange={(e) => setGlobalFilter(e.target.value)} placeholder={t('searchPlaceholder')} />
                </div>
                <Button label="Export" icon="pi pi-file-excel" severity="help" onClick={handleExport} />
                <Button label={t('new')} icon="pi pi-plus" severity="success" onClick={openNew} />
            </div>
        </div>
    );

    return (
        <div className="p-4">
            <Toast ref={toast} />
            <ConfirmDialog />
            <DataTable value={items} paginator rows={10} dataKey="id" loading={loading} globalFilter={globalFilter} globalFilterFields={['id', 'nom', 'prenom', 'email', 'role', 'regie.libelle']} header={header} emptyMessage={t('noUserFound')} className="p-datatable-striped" rowHover stripedRows>
                <Column field="nom" header={t('name')} sortable style={{ minWidth: '10rem' }} />
                <Column field="prenoms" header={t('firstNamesColumn')} sortable style={{ minWidth: '12rem' }} />
                <Column field="email" header={t('email')} sortable style={{ minWidth: '14rem' }} />
                <Column header={t('roleColumn')} body={roleBodyTemplate} sortable style={{ minWidth: '10rem' }} />
                <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: '8rem' }} />
            </DataTable>
            <Dialog visible={visible} style={{ width: '36rem' }} header={item.id ? t('editUserDialog') : t('newUserDialog')} modal className="p-fluid" onHide={hideDialog}>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">{t('name')} <span style={{ color: '#f44336' }}>*</span></label>
                    <InputText value={item.nom} onChange={(e) => setItem({ ...item, nom: e.target.value })} required autoFocus className={submitted && !item.nom ? 'p-invalid' : ''} placeholder={t('enterLastName')} />
                    {submitted && !item.nom && <small className="p-error">{t('lastNameRequired')}</small>}
                </div>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">{t('firstNamesColumn')}</label>
                    <InputText value={item.prenoms} onChange={(e) => setItem({ ...item, prenoms: e.target.value })} placeholder={t('enterFirstNames')} />
                </div>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">{t('email')} <span style={{ color: '#f44336' }}>*</span></label>
                    <InputText value={item.email} onChange={(e) => setItem({ ...item, email: e.target.value })} required type="email" className={submitted && !item.email ? 'p-invalid' : ''} placeholder="exemple@email.com" />
                    {submitted && !item.email && <small className="p-error">{t('emailRequired')}</small>}
                </div>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">
                        {t('passwordLabel')} {item.id ? <small className="text-500">{t('passwordLeaveBlank')}</small> : <span style={{ color: '#f44336' }}>*</span>}
                    </label>
                    <Password
                        value={item.password || ''}
                        onChange={(e) => setItem({ ...item, password: e.target.value })}
                        toggleMask
                        feedback={!item.id}
                        className={submitted && !item.id && !item.password ? 'p-invalid' : ''}
                        placeholder={t('passwordMinChars')}
                    />
                    {submitted && !item.id && !item.password && <small className="p-error">{t('passwordRequired')}</small>}
                </div>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">{t('roleColumn')} <span style={{ color: '#f44336' }}>*</span></label>
                    <Dropdown
                        value={item.role}
                        onChange={(e) => setItem({ ...item, role: e.value, regieId: e.value !== 'ANALYSTE_REGIE' ? null : item.regieId })}
                        options={roleOptions}
                        optionLabel="label"
                        optionValue="value"
                        placeholder={t('selectRolePlaceholder')}
                        className={submitted && !item.role ? 'p-invalid' : ''}
                    />
                    {submitted && !item.role && <small className="p-error">{t('roleRequired')}</small>}
                </div>
                {item.role === 'ANALYSTE_REGIE' && (
                    <div className="field mb-4">
                        <label className="font-bold block mb-2">{t('assignedAgency')} <span style={{ color: '#f44336' }}>*</span></label>
                        <Dropdown
                            value={item.regieId}
                            onChange={(e) => setItem({ ...item, regieId: e.value })}
                            options={regies}
                            optionLabel="libelle"
                            optionValue="id"
                            placeholder={t('selectAgencyPlaceholder')}
                            className={submitted && item.role === 'ANALYSTE_REGIE' && !item.regieId ? 'p-invalid' : ''}
                            filter
                        />
                        {submitted && item.role === 'ANALYSTE_REGIE' && !item.regieId && <small className="p-error">{t('agencyRequiredForAnalyst')}</small>}
                    </div>
                )}
                <div className="flex justify-content-end gap-2 mt-5">
                    <Button label={t('cancel')} icon="pi pi-times" text onClick={hideDialog} />
                    <Button label={t('save')} icon="pi pi-check" onClick={saveItem} />
                </div>
            </Dialog>
        </div>
    );
}
