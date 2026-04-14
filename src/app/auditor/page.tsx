"use client";

import React, { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  Shield, 
  Search, 
  Terminal, 
  Database, 
  AlertTriangle, 
  LogIn, 
  Eye, 
  ChevronRight, 
  ChevronDown, 
  Globe, 
  Cpu, 
  User, 
  Clock,
  ExternalLink,
  ChevronLeft,
  Activity,
  Server,
  Key,
  MapPin,
  Bug,
  ShieldCheck,
  Smartphone,
  Hash,
  Monitor,
  LayoutDashboard,
  Filter
} from "lucide-react";


interface AuditLog {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  oldValue: any | null;
  newValue: any | null;
  userId: string | null;
  userEmail: string | null;
  ipAddress: string;
  userAgent: string;
  error: string | null;
  status: string;
  createdAt: string;
}

interface ErrorLog {
  id: string;
  timestamp: string;
  error_type: string;
  error_message: string;
  stack_trace: string | null;
  request_path: string | null;
  request_method: string | null;
  ip_address: string;
  severity: string;
  resolved: boolean;
  resolved_by?: string | null;
  resolved_at?: string | null;
}

interface LoginHistory {
  id: string;
  email: string;
  event_type: string;
  ip_address: string;
  user_agent: string;
  location_city: string | null;
  location_country: string | null;
  success: boolean;
  failure_reason: string | null;
  timestamp: string;
  user_id?: string | null;
}

export default function IntegratedAuditorPanel() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (status === "loading") return;
    if (!session || session.user.role !== "AUDITOR") {
      router.replace("/");
    }
  }, [session, status, router]);

  const [activeTab, setActiveTab] = useState(searchParams?.get("tab") || "dashboard");
  const [data, setData] = useState<{ auditLogs: AuditLog[], errorLogs: ErrorLog[], loginHistory: LoginHistory[] }>({
    auditLogs: [],
    errorLogs: [],
    loginHistory: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAllData() {
      setIsLoading(true);
      try {
        const res = await fetch("/api/admin/audit");
        if (res.ok) {
          const result = await res.json();
          setData(result);
        }
      } catch (error) {
        console.error("Error fetching audit data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAllData();
  }, []);

  const getFilteredData = (type: 'logs' | 'errors' | 'logins') => {
    const term = searchTerm.toLowerCase();
    if (type === "logs") {
      return data.auditLogs.filter(l => 
        l.action.toLowerCase().includes(term) || l.entity.toLowerCase().includes(term) || l.userEmail?.toLowerCase().includes(term) || l.ipAddress.includes(term)
      );
    } else if (type === "errors") {
      return data.errorLogs.filter(l => 
        l.error_type.toLowerCase().includes(term) || l.error_message.toLowerCase().includes(term) || l.ip_address.includes(term)
      );
    } else {
      return data.loginHistory.filter(l => 
        l.email.toLowerCase().includes(term) || l.ip_address.includes(term) || l.event_type.toLowerCase().includes(term)
      );
    }
  };

  const getActiveTabContent = () => {
    switch(activeTab) {
      case 'dashboard':
        return <DashboardOverview data={data} setActiveTab={setActiveTab} />;
      case 'logs':
        return <AuditTable data={getFilteredData('logs') as AuditLog[]} expandedRow={expandedRow} setExpandedRow={setExpandedRow} />;
      case 'errors':
        return <ErrorTable data={getFilteredData('errors') as ErrorLog[]} expandedRow={expandedRow} setExpandedRow={setExpandedRow} />;
      case 'logins':
        return <LoginTable data={getFilteredData('logins') as LoginHistory[]} expandedRow={expandedRow} setExpandedRow={setExpandedRow} />;
      default:
        return <DashboardOverview data={data} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen text-gray-700 font-sans selection:bg-blue-100">
      {/* BARRA DE NAVEGACIÓN DE AUDITORÍA (ESTILO TECHSTORE) */}
      <div className="sticky top-[64px] z-40 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-14">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <NavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={LayoutDashboard} label="Resumen" />
            <NavButton active={activeTab === 'logs'} onClick={() => { setActiveTab('logs'); setExpandedRow(null); }} icon={Database} label="Logs" />
            <NavButton active={activeTab === 'errors'} onClick={() => { setActiveTab('errors'); setExpandedRow(null); }} icon={AlertTriangle} label="Errores" />
            <NavButton active={activeTab === 'logins'} onClick={() => { setActiveTab('logins'); setExpandedRow(null); }} icon={ShieldCheck} label="Seguridad" />
          </div>

          {activeTab !== 'dashboard' && (
            <div className="relative group hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 focus-within:text-blue-600 transition-colors" />
              <input 
                type="text"
                placeholder={`Buscar...`}
                className="bg-gray-50 border-gray-200 border focus:bg-white focus:border-blue-500 rounded-lg pl-9 pr-4 py-1.5 text-xs outline-none w-48 md:w-64 transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-2 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4" />
            <p className="text-xs font-medium text-gray-400">Cargando módulo de auditoría...</p>
          </div>
        ) : (
          <div className="animate-in fade-in duration-300">{getActiveTabContent()}</div>
        )}
      </main>
    </div>
  );
}

function DashboardOverview({ data, setActiveTab }: { data: any, setActiveTab: (v: string) => void }) {
  const stats = [
    { label: "Actividad Registrada", val: data.auditLogs.length, icon: Database, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Alertas Pendientes", val: data.errorLogs.filter((e: any) => !e.resolved).length, icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50" },
    { label: "Accesos Exitosos", val: data.loginHistory.filter((l: any) => l.success).length, icon: ShieldCheck, color: "text-green-600", bg: "bg-green-50" },
    { label: "Intentos Fallidos", val: data.loginHistory.filter((l: any) => !l.success).length, icon: Key, color: "text-orange-600", bg: "bg-orange-50" }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => <StatBox key={s.label} {...s} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentSection 
          title="Actividad Reciente" 
          icon={Activity} 
          items={data.auditLogs.slice(0, 5)} 
          renderItem={(log: any) => (
            <div key={log.id} className="flex items-center justify-between pb-3 border-b border-gray-100 last:border-0 last:pb-0">
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                    <Database className="h-4 w-4" />
                 </div>
                 <div>
                    <p className="text-sm font-semibold text-gray-900 leading-tight">{log.action}</p>
                    <p className="text-xs text-gray-500">{log.userEmail || "Sistema"}</p>
                 </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-gray-900">{new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                <p className="text-[10px] text-gray-400">{log.ipAddress}</p>
              </div>
            </div>
          )}
          onViewMore={() => setActiveTab('logs')}
        />

        <RecentSection 
          title="Errores del Sistema" 
          icon={Bug} 
          items={data.errorLogs.slice(0, 5)} 
          renderItem={(error: any) => (
            <div key={error.id} className="flex items-center justify-between pb-3 border-b border-gray-100 last:border-0 last:pb-0">
              <div className="flex items-center gap-3">
                 <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${error.severity === 'CRITICAL' ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-400'}`}>
                    <AlertTriangle className="h-4 w-4" />
                 </div>
                 <div>
                    <p className="text-sm font-semibold text-gray-900 leading-tight">{error.error_type}</p>
                    <p className="text-xs text-gray-500 truncate max-w-[180px]">{error.error_message}</p>
                 </div>
              </div>
              <div className="text-right">
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${error.severity === 'CRITICAL' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600'}`}>{error.severity}</span>
                <p className="text-[10px] text-gray-400 mt-1">{new Date(error.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>
          )}
          onViewMore={() => setActiveTab('errors')}
        />
      </div>
    </div>
  );
}

function NavButton({ active, onClick, icon: Icon, label }: any) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-4 py-4 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${active ? 'text-blue-600 border-blue-600' : 'text-gray-500 border-transparent hover:text-gray-900 hover:border-gray-200'}`}>
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

function StatBox({ label, val, icon: Icon, color, bg }: any) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all group">
      <div className="flex justify-between items-start mb-3">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-tight">{label}</span>
        <div className={`p-2 ${bg} rounded-lg ${color} transition-transform group-hover:scale-110`}><Icon className="h-4 w-4" /></div>
      </div>
      <div className="text-2xl font-bold text-gray-900">{val}</div>
    </div>
  );
}

function RecentSection({ title, icon: Icon, items, renderItem, onViewMore }: any) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-blue-600" />
          <h3 className="text-sm font-bold text-gray-900">{title}</h3>
        </div>
        <button onClick={onViewMore} className="text-xs font-bold text-blue-600 hover:text-blue-800 transition">
          Ver detalle →
        </button>
      </div>
      <div className="p-5 space-y-4">
        {items.length === 0 ? <p className="text-sm text-gray-400 text-center py-4 italic">Sin registros recientes.</p> : items.map(renderItem)}
      </div>
    </div>
  );
}

function AuditTable({ data, expandedRow, setExpandedRow }: any) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <table className="w-full text-left">
        <thead className="bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-500 border-b border-gray-100">
          <tr>
            <th className="px-6 py-4">Fecha / IP</th>
            <th className="px-6 py-4">Identidad</th>
            <th className="px-6 py-4">Acción / Entidad</th>
            <th className="px-6 py-4 text-right">Detalle</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map((log: any) => (
            <React.Fragment key={log.id}>
              <tr onClick={() => setExpandedRow(expandedRow === log.id ? null : log.id)} className={`group cursor-pointer hover:bg-gray-50 transition-colors ${expandedRow === log.id ? 'bg-blue-50/20' : ''}`}>
                <td className="px-6 py-4">
                    <span className="text-xs font-semibold text-gray-900 block">{new Date(log.createdAt).toLocaleDateString()}</span>
                    <span className="text-[10px] text-gray-400 font-mono tracking-tighter">{log.ipAddress}</span>
                </td>
                <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       <div className="w-6 h-6 rounded bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">{log.userEmail?.[0].toUpperCase() || 'S'}</div>
                       <span className="text-xs font-medium text-gray-900">{log.userEmail || "Sistema"}</span>
                    </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs font-semibold text-gray-900 block">{log.action}</span>
                  <span className="text-[10px] text-blue-600 font-bold uppercase">{log.entity}</span>
                </td>
                <td className="px-6 py-4 text-right">
                   <ChevronRight className={`inline h-4 w-4 text-gray-400 transition-transform ${expandedRow === log.id ? 'rotate-90 text-blue-600' : ''}`} />
                </td>
              </tr>
              {expandedRow === log.id && (
                <tr className="bg-gray-50/50">
                  <td colSpan={4} className="p-8">
                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div>
                           <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Metadatos Forenses</h4>
                           <div className="grid grid-cols-2 gap-4">
                              <MetaBox label="Transaction ID" val={log.id} />
                              <MetaBox label="Status" val={log.status} color={log.status === 'SUCCESS' ? 'text-green-600' : 'text-red-600'} />
                              <MetaBox label="User Agent" val={log.userAgent} className="col-span-2" />
                           </div>
                        </div>
                        <div>
                           <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Inspección de Datos</h4>
                           <DiffBox oldVal={log.oldValue} newVal={log.newValue} />
                        </div>
                     </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MetaBox({ label, val, className = "", color = "text-gray-900" }: any) {
  return (
    <div className={className}>
      <p className="text-[9px] font-bold text-gray-400 uppercase mb-1">{label}</p>
      <p className={`text-[11px] font-mono font-medium p-2 bg-white rounded border border-gray-200 ${color}`}>{val || "---"}</p>
    </div>
  );
}

function DiffBox({ oldVal, newVal }: any) {
  if (!oldVal && !newVal) return <div className="p-4 bg-white rounded border border-gray-200 text-xs text-gray-400 italic text-center">Sin cambios registrados.</div>;
  return (
    <div className="space-y-3 max-h-[300px] overflow-auto pr-2 custom-scrollbar">
      {oldVal && (
        <div className="p-3 bg-red-50/50 border border-red-100 rounded">
           <p className="text-[9px] font-bold text-red-500 uppercase mb-1">Anterior</p>
           <pre className="text-[10px] font-mono text-gray-500 whitespace-pre-wrap">{JSON.stringify(oldVal, null, 2)}</pre>
        </div>
      )}
      {newVal && (
        <div className="p-3 bg-green-50/50 border border-green-100 rounded">
           <p className="text-[9px] font-bold text-green-500 uppercase mb-1">Nuevo</p>
           <pre className="text-[10px] font-mono text-gray-800 font-semibold whitespace-pre-wrap">{JSON.stringify(newVal, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

function ErrorTable({ data, expandedRow, setExpandedRow }: any) {
    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-500 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Fecha / IP</th>
                <th className="px-6 py-4">Excepción</th>
                <th className="px-6 py-4">Nivel</th>
                <th className="px-6 py-4 text-right">Ver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.map((error: any) => (
                <React.Fragment key={error.id}>
                  <tr onClick={() => setExpandedRow(expandedRow === error.id ? null : error.id)} className={`group cursor-pointer hover:bg-gray-50 transition-colors ${expandedRow === error.id ? 'bg-red-50/10' : ''}`}>
                    <td className="px-6 py-4">
                        <span className="text-xs font-semibold text-gray-900 block">{new Date(error.timestamp).toLocaleDateString()}</span>
                        <span className="text-[10px] text-gray-400 font-mono">{error.ip_address}</span>
                    </td>
                    <td className="px-6 py-4">
                        <p className="text-xs font-semibold text-gray-900 block">{error.error_type}</p>
                        <p className="text-[10px] text-gray-400 truncate max-w-[220px]">{error.error_message}</p>
                    </td>
                    <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${error.severity === 'CRITICAL' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600'}`}>{error.severity}</span>
                    </td>
                    <td className="px-6 py-4 text-right"><ChevronRight className={`inline h-4 w-4 text-gray-400 ${expandedRow === error.id ? 'rotate-90 text-red-600' : ''}`} /></td>
                  </tr>
                  {expandedRow === error.id && (
                    <tr className="bg-gray-50/50">
                      <td colSpan={4} className="p-8">
                         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="space-y-4">
                               <MetaBox label="Solicitud HTTP" val={`${error.request_method || 'GET'} ${error.request_path}`} />
                               <div className="p-4 bg-white border border-red-100 rounded-lg">
                                  <p className="text-sm font-bold text-gray-900">{error.error_message}</p>
                               </div>
                            </div>
                            <div className="bg-gray-900 rounded-xl p-5 overflow-auto max-h-[300px] border border-white/5 shadow-xl">
                               <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-3">Stack Trace</p>
                               <pre className="text-[10px] font-mono text-gray-300 whitespace-pre-wrap">{error.stack_trace || "Sin datos."}</pre>
                            </div>
                         </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
    );
}

function LoginTable({ data, expandedRow, setExpandedRow }: any) {
    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-500 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Fecha / IP</th>
                <th className="px-6 py-4">Usuario</th>
                <th className="px-6 py-4">Ubicación</th>
                <th className="px-6 py-4 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.map((l: any) => (
                <React.Fragment key={l.id}>
                  <tr onClick={() => setExpandedRow(expandedRow === l.id ? null : l.id)} className={`group cursor-pointer hover:bg-gray-50 transition-colors ${expandedRow === l.id ? 'bg-green-50/10' : ''}`}>
                    <td className="px-6 py-4"><Timestamp date={l.timestamp} ip={l.ip_address} /></td>
                    <td className="px-6 py-4">
                       <span className="text-xs font-semibold text-gray-900 block">{l.email}</span>
                       <span className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">{l.event_type}</span>
                    </td>
                    <td className="px-6 py-4">
                       <span className="text-xs font-medium text-gray-700">{l.location_city || 'Desconocida'}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${l.success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {l.success ? 'EXITOSO' : 'FALLIDO'}
                       </span>
                    </td>
                  </tr>
                  {expandedRow === l.id && (
                    <tr className="bg-gray-50/50">
                      <td colSpan={4} className="p-8">
                         <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-4">
                               <MetaBox label="Session Token" val={l.id} />
                               <MetaBox label="User Agent" val={l.user_agent} className="col-span-2" />
                            </div>
                            <div className="bg-white rounded-xl p-8 flex flex-col items-center justify-center border border-gray-200 shadow-sm">
                               <div className={`p-3 rounded-full mb-3 ${l.success ? 'bg-green-600' : 'bg-red-600'} text-white shadow-lg`}>
                                  {l.success ? <ShieldCheck className="h-6 w-6" /> : <ShieldAlert className="h-6 w-6" />}
                               </div>
                               <p className="text-sm font-bold text-gray-900">{l.success ? 'ACCESO SEGURO' : 'RECHAZADO'}</p>
                               {!l.success && <p className="text-[10px] text-red-600 font-bold mt-1">{l.failure_reason}</p>}
                            </div>
                         </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
    );
}

const ShieldAlert = (props: any) => <AlertTriangle {...props} />;

function Timestamp({ date, ip }: any) {
  return (
    <div className="flex flex-col leading-tight">
      <span className="text-[11px] font-bold text-gray-900">{new Date(date).toLocaleDateString("es-ES")}</span>
      <span className="text-[9px] font-mono font-black text-gray-400 uppercase">{new Date(date).toLocaleTimeString("es-ES")}</span>
    </div>
  );
}

function Identity({ email, role }: any) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-6 h-6 rounded bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">{email?.[0].toUpperCase() || 'S'}</div>
      <div className="flex flex-col leading-tight">
        <span className="text-[11px] font-bold text-gray-900">{email || "Servicio Interno"}</span>
        <span className="text-[9px] font-mono text-blue-600 font-bold uppercase">{role}</span>
      </div>
    </div>
  );
}