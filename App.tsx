import React, { useState } from 'react';
import { EditorForm } from './components/EditorForm';
import { ReportPreview } from './components/ReportPreview';
import { INITIAL_DATA, ReportData, createNewReport } from './types';
import { Button } from './components/ui';
import { Eye, Edit2, Download, Zap, Plus, FileText, Trash2, Menu, X } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const App = () => {
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [reports, setReports] = useState<ReportData[]>([INITIAL_DATA]);
  const [activeReportId, setActiveReportId] = useState<string>(INITIAL_DATA.id);
  const [isExporting, setIsExporting] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const activeReport = reports.find(r => r.id === activeReportId) || reports[0];

  const handleFieldChange = (key: keyof ReportData, value: any) => {
    setReports(prev => prev.map(report => 
      report.id === activeReportId 
        ? { ...report, [key]: value }
        : report
    ));
  };

  const handleAddReport = () => {
    const newReport = createNewReport();
    setReports(prev => [...prev, newReport]);
    setActiveReportId(newReport.id);
    setMode('edit');
    setSidebarOpen(false);
  };

  const handleDeleteReport = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (reports.length === 1) {
        // If it's the last one, just reset it
        setReports([createNewReport()]);
        return;
    }
    const newReports = reports.filter(r => r.id !== id);
    setReports(newReports);
    if (activeReportId === id) {
        setActiveReportId(newReports[0].id);
    }
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const wasEdit = mode === 'edit';
      if (wasEdit) setMode('preview');
      
      // Wait for React to render DOM
      setTimeout(async () => {
        const element = document.getElementById('report-preview-container');
        if (!element) {
            setIsExporting(false);
            return;
        }

        const canvas = await html2canvas(element, {
          scale: 2, // High resolution
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff'
        });

        const imgData = canvas.toDataURL('image/png');
        
        // Calculate dimensions
        const imgWidth = 210; // A4 width in mm
        const pageHeight = 297; // A4 height in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        let heightLeft = imgHeight;
        let position = 0;

        // First page
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        // Add extra pages if content overflows
        while (heightLeft > 0) {
            position = heightLeft - imgHeight; // Align top of next page
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }

        const fileName = `MotorTest_${activeReport.ticketNumber || 'Report'}_${activeReport.client || 'Client'}.pdf`;
        pdf.save(fileName);
        
        if (wasEdit) setMode('edit');
        setIsExporting(false);
      }, 800); 

    } catch (error) {
      console.error('Export failed', error);
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-20 flex flex-col md:flex-row">
      
      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-100 transform transition-transform duration-200 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static md:h-screen md:sticky md:top-0`}>
         <div className="flex items-center justify-between p-4 border-b border-slate-800">
             <div className="flex items-center gap-2 font-bold text-lg">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                <Zap size={18} fill="currentColor" />
                </div>
                MotorSpec
             </div>
             <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400">
                 <X />
             </button>
         </div>

         <div className="p-4">
             <button 
                onClick={handleAddReport}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md transition-colors font-medium mb-6"
             >
                 <Plus size={16} /> New Report
             </button>

             <div className="space-y-1">
                 <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-2">Reports ({reports.length})</h3>
                 <div className="max-h-[calc(100vh-200px)] overflow-y-auto">
                    {reports.map((report) => (
                        <div 
                            key={report.id}
                            onClick={() => {
                                setActiveReportId(report.id);
                                if (window.innerWidth < 768) setSidebarOpen(false);
                            }}
                            className={`group flex items-center justify-between p-2 rounded-md cursor-pointer transition-colors ${activeReportId === report.id ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}
                        >
                            <div className="flex items-center gap-2 overflow-hidden">
                                <FileText size={16} />
                                <div className="flex flex-col truncate">
                                    <span className="text-sm font-medium truncate">{report.client || 'Untitled Client'}</span>
                                    <span className="text-xs opacity-60 truncate">#{report.ticketNumber || 'No Ticket'}</span>
                                </div>
                            </div>
                            <button 
                                onClick={(e) => handleDeleteReport(e, report.id)}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity"
                                title="Delete Report"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))}
                 </div>
             </div>
         </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-40 w-full border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 h-16 flex items-center justify-between px-4 md:px-8">
            <div className="flex items-center gap-2">
                <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 text-slate-600">
                    <Menu />
                </button>
                <h2 className="text-sm font-medium text-slate-500 hidden md:block">
                    Editing: <span className="text-slate-900">{activeReport.client || 'New Report'}</span>
                </h2>
            </div>
            
            <div className="flex items-center gap-2">
                 <div className="flex bg-slate-100 p-1 rounded-lg mr-2">
                    <button
                        onClick={() => setMode('edit')}
                        className={`px-3 py-1 text-sm font-medium rounded-md transition-all ${
                        mode === 'edit' 
                            ? 'bg-white text-slate-900 shadow-sm' 
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                    >
                        <span className="flex items-center gap-2"><Edit2 size={14} /> Editor</span>
                    </button>
                    <button
                        onClick={() => setMode('preview')}
                        className={`px-3 py-1 text-sm font-medium rounded-md transition-all ${
                        mode === 'preview' 
                            ? 'bg-white text-slate-900 shadow-sm' 
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                    >
                        <span className="flex items-center gap-2"><Eye size={14} /> Preview</span>
                    </button>
                </div>

                <Button 
                    onClick={handleExportPDF} 
                    disabled={isExporting}
                    variant="default"
                >
                    {isExporting ? 'Generating...' : (
                        <span className="flex items-center gap-2">
                        <Download size={16} /> Export PDF
                        </span>
                    )}
                </Button>
            </div>
        </header>

        <main className="p-4 md:p-8 max-w-5xl mx-auto">
            {mode === 'edit' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <EditorForm data={activeReport} onChange={handleFieldChange} />
                </div>
            )}

            {mode === 'preview' && (
                <div className="animate-in fade-in zoom-in-95 duration-300 flex justify-center">
                     <div className="shadow-2xl rounded-sm overflow-hidden bg-white print:shadow-none">
                        <ReportPreview id="report-preview-container" data={activeReport} />
                    </div>
                </div>
            )}
        </main>
      </div>

    </div>
  );
};

export default App;