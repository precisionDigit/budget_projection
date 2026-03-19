const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'pages', 'DashboardPage.tsx');
let content = fs.readFileSync(filePath, 'utf8');
let count = 0;

// 1. Add viewMode state before the return statement
const returnLine = '    return (\r\n        <div className="p-4">';
if (content.includes(returnLine)) {
    content = content.replace(returnLine,
        `    const [viewMode, setViewMode] = useState<'charts' | 'bi'>('charts');

    return (
        <div className="p-4">`);
    count++;
    console.log('1. Added viewMode state');
}

// 2. After the header closing div (before Horizon panel), add toggle + conditional
const headerEnd = '            </div>\r\n\r\n            {/* ═══ Panneau Administrateur : Horizon ═══ */}';
if (content.includes(headerEnd)) {
    content = content.replace(headerEnd,
        `            </div>

            {/* View mode toggle */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1rem',
                padding: '0.5rem',
                background: isDarkMode ? '#1b2838' : '#f8f9fa',
                borderRadius: '10px',
                width: 'fit-content'
            }}>
                <Button
                    label={t('chartsView')}
                    icon="pi pi-chart-line"
                    onClick={() => setViewMode('charts')}
                    className={viewMode === 'charts' ? '' : 'p-button-text'}
                    severity={viewMode === 'charts' ? undefined : 'secondary'}
                    size="small"
                    style={{
                        borderRadius: '8px',
                        fontWeight: viewMode === 'charts' ? 700 : 400,
                        transition: 'all 0.2s ease'
                    }}
                />
                <Button
                    label={t('biAnalytics')}
                    icon="pi pi-chart-bar"
                    onClick={() => setViewMode('bi')}
                    className={viewMode === 'bi' ? '' : 'p-button-text'}
                    severity={viewMode === 'bi' ? 'warning' : 'secondary'}
                    size="small"
                    style={{
                        borderRadius: '8px',
                        fontWeight: viewMode === 'bi' ? 700 : 400,
                        transition: 'all 0.2s ease'
                    }}
                />
            </div>

            {viewMode === 'bi' ? (
                <div style={{
                    background: isDarkMode ? '#1b2838' : '#ffffff',
                    border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    boxShadow: isDarkMode
                        ? '0 4px 20px rgba(0,0,0,0.3)'
                        : '0 2px 12px rgba(0,0,0,0.08)'
                }}>
                    <div style={{
                        padding: '1rem 1.5rem',
                        borderBottom: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem'
                    }}>
                        <i className="pi pi-chart-bar" style={{ color: '#FF9800', fontSize: '1.2rem' }} />
                        <span style={{ fontWeight: 600, color: isDarkMode ? '#e0e0e0' : '#333' }}>
                            {t('biAnalytics')} — Superset
                        </span>
                        <a
                            href="http://localhost:8088"
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                marginLeft: 'auto',
                                color: '#1976d2',
                                fontSize: '0.85rem',
                                textDecoration: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.3rem'
                            }}
                        >
                            <i className="pi pi-external-link" style={{ fontSize: '0.8rem' }} />
                            {t('openFullscreen')}
                        </a>
                    </div>
                    <iframe
                        src="http://localhost:8088/superset/dashboard/1/?standalone=true"
                        width="100%"
                        height="800px"
                        frameBorder="0"
                        style={{
                            border: 'none',
                            background: isDarkMode ? '#1a1a2e' : '#ffffff'
                        }}
                        title="Superset BI Dashboard"
                    />
                </div>
            ) : (
            <>

            {/* ═══ Panneau Administrateur : Horizon ═══ */}`);
    count++;
    console.log('2. Added toggle + BI iframe + conditional start');
}

// 3. Before the closing style tag, close the conditional
const closingPart = `            <style>{\`
                .hover-card:hover {`;
if (content.includes(closingPart)) {
    content = content.replace(closingPart,
        `            </>
            )}

            <style>{\`
                .hover-card:hover {`);
    count++;
    console.log('3. Closed conditional before style tag');
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('\\nTotal: ' + count + ' replacements applied');
