import * as XLSX from 'xlsx';

interface ExportColumn {
    field: string;
    header: string;
}

export const exportToExcel = (data: any[], columns: ExportColumn[], filename: string) => {
    // Transformer les données pour utiliser les headers comme noms de colonnes
    const exportData = data.map(item => {
        const row: Record<string, any> = {};
        columns.forEach(col => {
            row[col.header] = item[col.field] ?? '';
        });
        return row;
    });

    // Créer la feuille de calcul
    const worksheet = XLSX.utils.json_to_sheet(exportData);

    // Définir les largeurs de colonnes automatiquement
    const columnWidths = columns.map(col => ({
        wch: Math.max(col.header.length, 15)
    }));
    worksheet['!cols'] = columnWidths;

    // Créer le workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Données');

    // Télécharger le fichier
    XLSX.writeFile(workbook, `${filename}.xlsx`);
};
