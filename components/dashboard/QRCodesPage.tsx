import React, { useState } from 'react';
import { 
  QrCode, Download, Copy, ExternalLink, 
  Plus, Check, RefreshCw, KeyRound
} from 'lucide-react';
import { useToast } from '../common/Toast';
import { useTableSecurity } from '../../hooks/useTableSecurity';

const QRCodesPage: React.FC = () => {
  const { showToast } = useToast();
  const {
    tables,
    tableCodes,
    addTable,
    regenerateTableCode,
    regenerateAllTableCodes,
  } = useTableSecurity();
  const [copiedTable, setCopiedTable] = useState<string | null>(null);

  const getQRUrl = (tableId: string) => {
    return `${window.location.origin}/customer?table=${tableId}&qr=1`;
  };

  const copyUrl = (tableId: string) => {
    const url = getQRUrl(tableId);
    navigator.clipboard.writeText(url);
    setCopiedTable(tableId);
    showToast(`Table #${tableId} link copied!`, 'success');
    setTimeout(() => setCopiedTable(null), 2000);
  };

  const handleAddTable = () => {
    const { tableId, code } = addTable();
    showToast(`Table #${tableId} created with verification code ${code}!`, 'success');
  };

  const handleRegenerateCode = (tableId: string) => {
    const newCode = regenerateTableCode(tableId);
    showToast(`Table #${tableId} code updated to ${newCode}`, 'success');
  };

  const handleRegenerateAll = () => {
    regenerateAllTableCodes();
    showToast('All table verification codes rotated!', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-heading tracking-tight">
            Table QR Code Stands
          </h1>
          <p className="text-stone-500 text-xs sm:text-sm font-medium mt-0.5">
            Each table has a unique 4-digit verification code. Guests must enter the code printed on their table stand to place orders.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleRegenerateAll}
            className="px-4 py-2.5 bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shadow-2xs active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5 text-amber-600" />
            <span>Rotate All Codes</span>
          </button>

          <button
            onClick={handleAddTable}
            className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shadow-xs active:scale-95"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Add New Table Stand</span>
          </button>
        </div>
      </div>

      {/* QR Code Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {tables.map(table => {
          const url = getQRUrl(table);
          const qrImageSrc = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&margin=10&data=${encodeURIComponent(url)}`;
          const isCopied = copiedTable === table;
          const tableCode = tableCodes[table] || '----';

          return (
            <div
              key={table}
              className="bg-white rounded-3xl border border-stone-200/80 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-800 font-black text-sm flex items-center justify-center">
                      #{table}
                    </span>
                    <h3 className="font-extrabold text-stone-900 text-base">
                      Table {table}
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                    Active Stand
                  </span>
                </div>

                {/* Table Verification Code Box */}
                <div className="mb-3 px-3.5 py-2.5 rounded-2xl bg-stone-900 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-widest text-stone-400 leading-none">
                        Table Code
                      </p>
                      <p className="text-base font-black font-mono tracking-[0.2em] text-amber-400 mt-0.5">
                        {tableCode}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRegenerateCode(table)}
                    className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-bold text-stone-200 flex items-center gap-1 transition-colors"
                    title={`Generate new code for Table ${table}`}
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>New</span>
                  </button>
                </div>

                {/* QR Code Container */}
                <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-stone-200/70 mb-4 flex flex-col items-center justify-center">
                  <img
                    src={qrImageSrc}
                    alt={`QR Code Table ${table}`}
                    className="w-36 h-36 rounded-xl bg-white p-2 shadow-2xs mix-blend-multiply"
                    loading="lazy"
                  />
                  <p className="text-[10px] font-mono text-stone-400 mt-2 truncate w-full text-center">
                    /customer?table={table}&amp;qr=1
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  <button
                    onClick={() => copyUrl(table)}
                    className="flex-1 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={() => window.open(url, '_blank')}
                    className="flex-1 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open</span>
                  </button>
                </div>

                <a
                  href={qrImageSrc}
                  download={`table-${table}-qr.png`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Stand Image</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default QRCodesPage;
