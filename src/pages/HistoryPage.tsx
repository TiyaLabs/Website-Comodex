import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { FileSpreadsheet, FileIcon as FilePdf, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const HistoryPage: React.FC = () => {
  const { data } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 30; // Sekitar 1 bulan (30 hari)

  const filteredData = data.filter(item => 
    item.date.includes(searchTerm)
  );

  // Kembalikan ke halaman 1 setiap kali melakukan pencarian
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
  const currentData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const exportExcel = () => {
    const wsData = filteredData.map(d => ({
      Tanggal: d.date,
      'Batubara HBA': d.batubara.hba,
      'Batubara ICI': d.batubara.ici,
      'Batubara ICI1': d.batubara.ici1,
      'Emas HMA': d.emas.hma,
      'Emas LBMA': d.emas.lbma,
      'Nikel HMA': d.nikel.hma,
      'Nikel LME': d.nikel.lme,
      'Tembaga HMA': d.tembaga.hma,
      'Tembaga LME': d.tembaga.lme,
      'Aluminium HMA': d.aluminium.hma,
      'Aluminium LME': d.aluminium.lme,
    }));
    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Riwayat Komoditas");
    XLSX.writeFile(wb, "riwayat_komoditas.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF('landscape');
    
    const tableColumn = ["Tanggal", "B. HBA", "B. ICI", "Emas HMA", "Emas LBMA", "Nikel HMA", "Nikel LME", "Tembaga HMA", "Alum. HMA"];
    const tableRows: any[] = [];

    filteredData.forEach(d => {
      const rowData = [
        d.date,
        d.batubara.hba.toFixed(2),
        d.batubara.ici.toFixed(2),
        d.emas.hma.toFixed(2),
        d.emas.lbma.toFixed(2),
        d.nikel.hma.toFixed(2),
        d.nikel.lme.toFixed(2),
        d.tembaga.hma.toFixed(2),
        d.aluminium.hma.toFixed(2)
      ];
      tableRows.push(rowData);
    });

    doc.text("Riwayat Harga Komoditas", 14, 15);
    (doc as any).autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 20,
      theme: 'grid',
      styles: { fontSize: 8 }
    });
    doc.save("riwayat_komoditas.pdf");
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Riwayat Data</h2>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Cari tanggal (YYYY-MM-DD)" 
              className="input-field" 
              style={{ paddingLeft: '36px', width: '250px', marginTop: 0 }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={exportExcel} className="btn" style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#10b981', color: 'white' }}>
            <FileSpreadsheet size={18} /> Excel
          </button>
          <button onClick={exportPDF} className="btn" style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#ef4444', color: 'white' }}>
            <FilePdf size={18} /> PDF
          </button>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Batubara (HBA/ICI/ICI1)</th>
              <th>Emas (HMA/LBMA)</th>
              <th>Nikel (HMA/LME)</th>
              <th>Tembaga (HMA/LME)</th>
              <th>Aluminium (HMA/LME)</th>
            </tr>
          </thead>
          <tbody>
            {currentData.map((row) => (
              <tr key={row.id}>
                <td style={{ fontWeight: 500 }}>{row.date}</td>
                <td>{row.batubara.hba.toFixed(2)} / {row.batubara.ici.toFixed(2)} / {row.batubara.ici1.toFixed(2)}</td>
                <td>{row.emas.hma.toFixed(2)} / {row.emas.lbma.toFixed(2)}</td>
                <td>{row.nikel.hma.toFixed(2)} / {row.nikel.lme.toFixed(2)}</td>
                <td>{row.tembaga.hma.toFixed(2)} / {row.tembaga.lme.toFixed(2)}</td>
                <td>{row.aluminium.hma.toFixed(2)} / {row.aluminium.lme.toFixed(2)}</td>
              </tr>
            ))}
            {currentData.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '24px' }}>Data tidak ditemukan</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {filteredData.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-color)', flexWrap: 'wrap', gap: '16px' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredData.length)} dari {filteredData.length} data
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              style={{ 
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', 
                background: currentPage === 1 ? 'transparent' : 'var(--accent-color)', 
                color: currentPage === 1 ? 'var(--text-secondary)' : '#fff', 
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <ChevronLeft size={18} />
            </button>
            <span style={{ display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: '0.875rem', fontWeight: 600 }}>
              Halaman {currentPage} dari {totalPages}
            </span>
            <button 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              style={{ 
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', 
                background: currentPage === totalPages ? 'transparent' : 'var(--accent-color)', 
                color: currentPage === totalPages ? 'var(--text-secondary)' : '#fff', 
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
