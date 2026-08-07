import React, { useState, useMemo } from 'react';
import { OrderLog } from '../types';
import * as XLSX from 'xlsx';
import { isWithinInterval, parse, startOfDay, endOfDay, isValid } from 'date-fns';

interface ReportViewProps {
  logs: OrderLog[];
  uniqueCrms: string[];
}

const ReportView: React.FC<ReportViewProps> = ({ logs, uniqueCrms }) => {
  const [viewMode, setViewMode] = useState<'today' | 'history'>('today');
  
  // Date range state (only used for History view)
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  
  // Filter state
  const [crmFilter, setCrmFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [partySearch, setPartySearch] = useState<string>('');

  // Extract unique statuses
  const uniqueStatuses = useMemo(() => {
    const statuses = logs.map(l => l.orderStatus).filter(Boolean);
    return Array.from(new Set(statuses)).sort();
  }, [logs]);

  // Filter logs based on active criteria
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      // Date Filter
      let matchesDate = true;
      try {
        const logDate = new Date(log.timestamp);
        
        if (viewMode === 'today') {
           // Display only logs for TODAY
           matchesDate = isValid(logDate) && logDate.toDateString() === new Date().toDateString();
        } else {
           // History view: apply date range filter if values exist
           if (startDate && endDate) {
             const start = startOfDay(new Date(startDate));
             const end = endOfDay(new Date(endDate));
             if (isValid(logDate) && isValid(start) && isValid(end)) {
               matchesDate = isWithinInterval(logDate, { start, end });
             }
           }
        }
      } catch (e) {
        matchesDate = false;
      }

      // CRM Filter
      const matchesCrm = crmFilter === 'all' || log.crmName === crmFilter;

      // Status Filter
      const matchesStatus = statusFilter === 'all' || log.orderStatus === statusFilter;

      // Party Search Filter
      const term = partySearch.toLowerCase();
      const matchesParty = !term || 
        log.clientName.toLowerCase().includes(term) || 
        log.id.toLowerCase().includes(term);

      return matchesDate && matchesCrm && matchesStatus && matchesParty;
    });
  }, [logs, startDate, endDate, crmFilter, statusFilter, partySearch, viewMode]);

  // Handle Export to Excel
  const handleExport = () => {
    // Format data for Excel
    const exportData = filteredLogs.map(log => ({
      'Date & Time': log.timestamp ? new Date(log.timestamp).toLocaleString() : 'N/A',
      'Client ID': log.id,
      'CRM Name': log.crmName,
      'Client Name': log.clientName,
      'Order Status': log.orderStatus,
      'Remark': log.remark,
      'Next Follow-Up': log.nextFollowUpDate
    }));

    // Generate Excel File
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Call Logs');
    
    // Auto-size columns slightly
    const columnWidths = [
      { wch: 20 }, // Date
      { wch: 15 }, // ID
      { wch: 20 }, // CRM
      { wch: 25 }, // Client Name
      { wch: 15 }, // Status
      { wch: 40 }, // Remark
      { wch: 15 }  // Follow Up
    ];
    worksheet['!cols'] = columnWidths;

    // Trigger download
    const fileName = `Call_Logs_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  const getStatusBadgeColor = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s.includes('recieved') || s.includes('received')) return 'bg-emerald-500/10 text-emerald-400';
    if (s.includes('not recieved') || s.includes('not received')) return 'bg-red-500/10 text-red-400';
    if (s.includes('payment pending')) return 'bg-amber-500/10 text-amber-400';
    return 'bg-blue-500/10 text-blue-400'; // Default fallback
  };

  return (
    <div className="bg-[#141414] rounded-2xl shadow-lg border border-amber-400/10 overflow-hidden animate-in fade-in duration-500">

      {/* Header & Filters */}
      <div className="p-6 border-b border-amber-400/10 bg-[#1c1c1c]/50 space-y-4">
        <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-black text-amber-50 flex items-center">
              <i className="fa-solid fa-chart-pie mr-3 text-amber-400"></i>
              Call Logs Report
            </h2>

            {/* View Toggle */}
            <div className="bg-[#0a0a0a] p-1 rounded-lg flex space-x-1 border border-amber-400/10">
              <button
                onClick={() => setViewMode('today')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                  viewMode === 'today'
                    ? 'bg-linear-to-r from-amber-300 to-amber-500 text-[#1c1408] shadow-sm'
                    : 'text-slate-400 hover:text-amber-200'
                }`}
              >
                Today
              </button>
              <button
                onClick={() => setViewMode('history')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                  viewMode === 'history'
                    ? 'bg-linear-to-r from-amber-300 to-amber-500 text-[#1c1408] shadow-sm'
                    : 'text-slate-400 hover:text-amber-200'
                }`}
              >
                History
              </button>
            </div>
          </div>

          <button
            onClick={handleExport}
            disabled={filteredLogs.length === 0}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold shadow-sm hover:bg-emerald-700 transition flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <i className="fa-solid fa-file-excel mr-2"></i> Download Excel
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          {viewMode === 'history' ? (
            <>
              {/* Start Date */}
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">From Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1c1c] border border-amber-400/20 rounded-lg focus:ring-2 focus:ring-amber-400/40 outline-none text-sm text-amber-50"
                />
              </div>

              {/* End Date */}
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">To Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1c1c] border border-amber-400/20 rounded-lg focus:ring-2 focus:ring-amber-400/40 outline-none text-sm text-amber-50"
                />
              </div>
            </>
          ) : (
            <div className="col-span-1 md:col-span-2 flex items-center border border-amber-400/20 bg-amber-400/5 rounded-lg px-4 text-amber-300 text-sm font-semibold">
              <i className="fa-solid fa-clock-rotate-left mr-3"></i>
              Showing logs created exactly today. Switch to History for date range formatting.
            </div>
          )}

          {/* CRM Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">CRM Name</label>
            <div className="relative">
              <select
                title="crmNameFilter"
                value={crmFilter}
                onChange={(e) => setCrmFilter(e.target.value)}
                className="w-full px-3 py-2 bg-[#1c1c1c] border border-amber-400/20 rounded-lg focus:ring-2 focus:ring-amber-400/40 outline-none text-sm appearance-none cursor-pointer text-amber-50"
              >
                <option value="all">All CRMs</option>
                {uniqueCrms.map(crm => (
                  <option key={crm} value={crm}>{crm}</option>
                ))}
              </select>
              <i className="fa-solid fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-[10px] pointer-events-none"></i>
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Order Status</label>
            <div className="relative">
              <select
                title="statusFilter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 bg-[#1c1c1c] border border-amber-400/20 rounded-lg focus:ring-2 focus:ring-amber-400/40 outline-none text-sm appearance-none cursor-pointer text-amber-50"
              >
                <option value="all">All Statuses</option>
                {uniqueStatuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              <i className="fa-solid fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-[10px] pointer-events-none"></i>
            </div>
          </div>

          {/* Party Search */}
          <div className="lg:col-span-1">
            <label className="block text-xs font-bold text-slate-400 mb-1">Search Party / ID</label>
            <div className="relative">
              <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-[10px]"></i>
              <input
                type="text"
                placeholder="Name or ID..."
                value={partySearch}
                onChange={(e) => setPartySearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#1c1c1c] border border-amber-400/20 rounded-lg focus:ring-2 focus:ring-amber-400/40 outline-none text-sm transition-all text-amber-50"
              />
            </div>
          </div>
        </div>

        {/* Quick clear filters */}
        {(startDate || endDate || crmFilter !== 'all' || statusFilter !== 'all') && (
          <div className="flex justify-end">
            <button
              onClick={() => {
                setStartDate('');
                setEndDate('');
                setCrmFilter('all');
                setStatusFilter('all');
                setPartySearch('');
              }}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 hover:underline"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Results Subheader */}
      <div className="px-6 py-3 bg-[#141414] border-b border-amber-400/10 flex justify-between items-center text-xs font-medium text-slate-400">
        <span>Showing {filteredLogs.length} logs</span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto max-h-[600px]">
        <table className="w-full text-left border-collapse relative">
          <thead className="sticky top-0 z-10">
            <tr className="bg-[#1c1c1c] text-slate-400 text-[10px] uppercase tracking-wider font-bold">
              <th className="px-6 py-4 border-b border-amber-400/10 whitespace-nowrap">Date & Time</th>
              <th className="px-6 py-4 border-b border-amber-400/10 whitespace-nowrap">Client</th>
              <th className="px-6 py-4 border-b border-amber-400/10 whitespace-nowrap">CRM Name</th>
              <th className="px-6 py-4 border-b border-amber-400/10 whitespace-nowrap">Order Status</th>
              <th className="px-6 py-4 border-b border-amber-400/10 whitespace-nowrap">Remark</th>
              <th className="px-6 py-4 border-b border-amber-400/10 whitespace-nowrap text-center">Attachment</th>
              <th className="px-6 py-4 border-b border-amber-400/10 whitespace-nowrap text-right">Follow-Up</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 bg-[#141414]">
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log, idx) => (
                <tr key={idx} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-xs font-bold text-slate-300 border border-amber-400/10 bg-[#1c1c1c] px-2 py-1 rounded-md shadow-sm">
                      {log.timestamp ? new Date(log.timestamp).toLocaleDateString('en-GB') : 'N/A'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-[#1c1408] bg-linear-to-br from-amber-300 to-amber-500 px-1.5 py-0.5 rounded w-fit mb-1">{log.id}</span>
                      <span className="text-sm font-semibold text-amber-50">{log.clientName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-xs font-medium text-amber-400 bg-amber-400/10 px-2 py-1 rounded-md border border-amber-400/20">
                      <i className="fa-solid fa-user-tie mr-1.5 text-amber-400/70"></i>
                      {log.crmName}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full ${getStatusBadgeColor(log.orderStatus)}`}>
                      {log.orderStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs text-slate-400 min-w-[200px] italic">
                      {log.remark ? `"${log.remark}"` : '-'}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap justify-center gap-2">
                      {(() => {
                        if (!log.attachmentUrl) {
                          return <span className="text-[10px] text-slate-500 italic">None</span>;
                        }

                        const urls = log.attachmentUrl.split(',').map(u => u.trim()).filter(u => u && u.startsWith('http'));

                        if (urls.length === 0) {
                           return <span className="text-[10px] text-slate-500 italic">None</span>;
                        }

                        return urls.map((url, urlIndex) => {
                          let fileId = "";
                          let viewUrl = url;
                          let downloadUrl = url;
                          let thumbnailUrl = url;

                          if (url.includes('drive.google.com')) {
                            const match = url.match(/[?&]id=([^&]+)/) || url.match(/\/d\/([^\/]+)/);
                            if (match) {
                              fileId = match[1];
                              viewUrl = `https://drive.google.com/file/d/${fileId}/view`;
                              downloadUrl = `https://docs.google.com/uc?export=download&id=${fileId}`;
                              thumbnailUrl = `https://drive.google.com/thumbnail?id=${fileId}&sz=w200-h200`;
                            }
                          }

                          // Since input accept is image/*,audio/*, treat everything non-audio as image
                          const isAudio = url.match(/\.(mp3|wav|ogg|m4a)$/i);
                          const isImage = !isAudio;

                          return (
                            <div key={urlIndex} className="flex flex-col items-center gap-1 group">
                              {isImage && fileId ? (
                                <a
                                  href={viewUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="relative w-16 h-12 bg-[#1c1c1c] rounded border border-amber-400/10 overflow-hidden flex items-center justify-center transition-all hover:border-amber-400/40 hover:shadow-md group"
                                >
                                  <img
                                    src={thumbnailUrl}
                                    alt="Preview"
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      (e.target as any).style.display = 'none';
                                      (e.target as any).nextSibling.style.display = 'flex';
                                    }}
                                  />
                                  <div className="hidden items-center justify-center w-full h-full text-slate-500">
                                    <i className="fa-solid fa-image text-lg"></i>
                                  </div>
                                  <div className="absolute inset-0 bg-amber-400/0 group-hover:bg-amber-400/10 transition-colors flex items-center justify-center">
                                    <i className="fa-solid fa-eye text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md bg-white/90 p-1.5 rounded-full text-[10px]"></i>
                                  </div>
                                </a>
                              ) : (
                                <a
                                  href={downloadUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  download={`${log.clientName}_attachment_${urlIndex + 1}`}
                                  className="relative w-16 h-12 bg-[#1c1c1c] rounded border border-amber-400/10 overflow-hidden flex items-center justify-center transition-all hover:border-amber-400/40 hover:shadow-md group"
                                >
                                  <div className="flex items-center justify-center w-full h-full text-slate-500">
                                    <i className={`fa-solid ${isAudio ? 'fa-music' : 'fa-file-lines'} text-lg`}></i>
                                  </div>
                                  <div className="absolute inset-0 bg-amber-400/0 group-hover:bg-amber-400/10 transition-colors flex items-center justify-center">
                                    <i className="fa-solid fa-download text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md bg-white/90 p-1.5 rounded-full text-[10px]"></i>
                                  </div>
                                </a>
                              )}
                              <span className="text-[8px] font-black text-amber-400 uppercase tracking-tighter">
                                {isAudio ? 'Audio' : isImage ? 'Preview' : 'Download'}
                              </span>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <span className="text-xs font-medium text-slate-400 flex justify-end items-center">
                      <i className="fa-regular fa-calendar mr-1.5 opacity-50"></i>
                      {log.nextFollowUpDate || 'N/A'}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center text-slate-500">
                  <div className="flex flex-col items-center">
                    <i className="fa-solid fa-filter-circle-xmark text-4xl mb-4 opacity-20"></i>
                    <p className="text-sm font-medium text-slate-500">No logs found matching criteria.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportView;
