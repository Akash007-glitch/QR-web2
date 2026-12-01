import React, { useState } from 'react';
import { 
  QrCode, Download, Copy, ExternalLink, 
  Plus, Check, Sparkles, Printer 
} from 'lucide-react';
import { TABLES } from '../../constants';
import { useToast } from '../common/Toast';

const QRCodesPage: React.FC = () => {
  const { showToast } = useToast();
  const [tableList, setTableList] = useState<string[]>(TABLES);
  const [copiedTable, setCopiedTable] = useState<string | null>(null);

  const getQRUrl = (tableId: string) => {
    return `${window.location.origin}/customer?table=${tableId}`;
  };

  const copyUrl = (tableId: string) => {
    const url = getQRUrl(tableId);
    navigator.clipboard.writeText(url);
    setCopiedTable(tableId);
    showToast(`Table #${tableId} link copied!`, 'success');
    setTimeout(() => setCopiedTable(null), 2000);
  };

  const handleAddTable = () => {
    const nextTableNum = (tableList.length + 1).toString();
    setTableList(prev => [...prev, nextTableNum]);
    showToast(`Table #${nextTableNum} created!`, 'success');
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
            Download and print QR stands for tables. Scanning opens the contactless live menu instantly.
          </p>
        </div>

        <button
          onClick={handleAddTable}
          className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shadow-xs self-start sm:self-auto active:scale-95"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Add New Table Stand</span>
        </button>
      </div>

      {/* QR Code Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {tableList.map(table => {
          const url = getQRUrl(table);
          const qrImageSrc = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&margin=10&data=${encodeURIComponent(url)}`;
          const isCopied = copiedTable === table;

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

                {/* QR Code Container */}
                <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-stone-200/70 mb-4 flex flex-col items-center justify-center">
                  <img
                    src={qrImageSrc}
                    alt={`QR Code Table ${table}`}
                    className="w-36 h-36 rounded-xl bg-white p-2 shadow-2xs mix-blend-multiply"
                    loading="lazy"
                  />
                  <p className="text-[10px] font-mono text-stone-400 mt-2 truncate w-full text-center">
                    /customer?table={table}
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
