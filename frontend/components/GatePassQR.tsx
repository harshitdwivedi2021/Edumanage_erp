import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Clock, User, Shield, Info, Calendar } from 'lucide-react';

interface GatePassData {
  id: string;
  studentName: string;
  guardianName: string;
  class: string;
  rollNo: string;
  date: string;
  time: string;
  day: string;
  reason?: string;
}

interface GatePassQRProps {
  data: GatePassData;
}

export function GatePassQR({ data }: GatePassQRProps) {
  const qrString = `EDUMANAGE GATE PASS
ID: ${data.id.toUpperCase()}
STUDENT: ${data.studentName}
GUARDIAN: ${data.guardianName}
ROLL: ${data.rollNo}
CLASS: ${data.class}
TIME: ${data.date} | ${data.time}
REASON: ${data.reason || 'Official'}
VERIFIED: YES`.trim();

  const printPass = () => {
    window.print();
  };

  return (
    <div className="flex flex-col items-center p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 printable-pass">
      <div className="w-full flex justify-between items-center mb-6 border-b pb-4 border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Digital Gate Pass
          </h2>
        </div>
        <div className="text-xs font-mono text-slate-400">
          ID: {data.id.toUpperCase()}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 w-full mb-8">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <User className="w-4 h-4 text-slate-400 mt-0.5" />
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Student Name</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{data.studentName}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Info className="w-4 h-4 text-slate-400 mt-0.5" />
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Guardian / Relative</p>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{data.guardianName}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-4 h-4 border border-slate-400 rounded-sm flex items-center justify-center text-[8px] font-bold text-slate-400 mt-0.5">C</div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Class / Roll No</p>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{data.class} • {data.rollNo}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4 text-right">
          <div className="flex items-start gap-3 justify-end">
             <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Date & Day</p>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {data.date} <span className="text-blue-500">({data.day})</span>
              </p>
            </div>
            <Calendar className="w-4 h-4 text-slate-400 mt-0.5" />
          </div>
          <div className="flex items-start gap-3 justify-end">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Check-out Time</p>
              <p className="text-sm font-bold text-blue-600">{data.time}</p>
            </div>
            <Clock className="w-4 h-4 text-blue-500 mt-0.5" />
          </div>
          {data.reason && (
            <div className="text-right">
               <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Reason</p>
               <p className="text-xs italic text-slate-500 truncate max-w-[150px]">{data.reason}</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-inner border border-slate-50 mb-6 group cursor-pointer hover:bg-slate-50 transition-colors">
        <QRCodeSVG 
          value={qrString} 
          size={180} 
          level="H"
          includeMargin={true}
        />
      </div>

      <div className="w-full text-center space-y-4">
        <p className="text-[10px] text-slate-400 px-6">
          This digital pass is valid only for the date and time mentioned above. 
          Scan this at the main gate for verification.
        </p>
        <button 
          onClick={printPass}
          className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold transition-all no-print"
        >
          Print Gate Pass
        </button>
      </div>
    </div>
  );
}
