"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
  Laptop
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

export default function ForensicAuditPage() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const initialTab = searchParams?.get("tab") || "logs";
  const [activeTab, setActiveTab] = useState(initialTab);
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

  const getFilteredData = () => {
    const term = searchTerm.toLowerCase();
    if (activeTab === "logs") {
      return data.auditLogs.filter(l => 
        l.action.toLowerCase().includes(term) || l.entity.toLowerCase().includes(term) || l.userEmail?.toLowerCase().includes(term) || l.ipAddress.includes(term)
      );
    } else if (activeTab === "errors") {
      return data.errorLogs.filter(l => 
        l.error_type.toLowerCase().includes(term) || l.error_message.toLowerCase().includes(term) || l.ip_address.includes(term)
      );
    } else {
      return data.loginHistory.filter(l => 
        l.email.toLowerCase().includes(term) || l.ip_address.includes(term) || l.event_type.toLowerCase().includes(term)
      );
    }
  };

  const currentData = getFilteredData();

  return (
    <div className="bg-gray-50 min-h-screen text-gray-700 font-sans selection:bg-blue-100 selection:text-blue-900">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center border border-blue-100 shadow-sm">
              <Shield className="text-blue-600 h-6 w-6" />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 tracking-tight flex items-center gap-2">
                Nictichu <span className="text-blue-600 text-[10px] font-mono uppercase tracking-[0.15em] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">Forensic Engine v2+</span>
              </h1>
              <p className="text-[10px] text-gray-400 font-mono uppercase tracking-widest mt-0.5">Visibilidad Total de Seguridad e Integridad</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
              <input 
                type="text"
                placeholder={`Filtrar en ${activeTab === 'logs' ? 'auditoría' : activeTab === 'errors' ? 'errores' : 'logins'}...`}
                className="bg-gray-100 border-transparent border focus:bg-white focus:border-blue-300 rounded-xl pl-10 pr-4 py-2 text-sm outline-none w-64 lg:w-80 transition-all font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {session?.user?.role === "ADMIN" && (
              <Link href="/admin" className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400 hover:text-gray-900" title="Volver al Dashboard Administrativo">
                <ChevronLeft className="h-5 w-5" />
              </Link>
            )}
            {session?.user?.role === "AUDITOR" && (
              <Link href="/auditor" className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400 hover:text-gray-900" title="Volver al Panel de Auditoría">
                <ChevronLeft className="h-5 w-5" />
              </Link>
            )}

            <div className="h-8 w-px bg-gray-200 mx-2" />
            
            <div className="relative group">
              <button className="flex items-center gap-3 p-1 pr-3 hover:bg-gray-100 rounded-xl transition text-gray-600">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-sm">
                  <User className="h-4 w-4" />
                </div>
                <div className="flex flex-col items-start leading-tight">
                  <span className="text-xs font-bold text-gray-900">{session?.user?.name || session?.user?.email?.split('@')[0]}</span>
                  <span className="text-[10px] font-mono text-blue-600 font-bold uppercase tracking-widest">{session?.user?.role}</span>
                </div>
                <ChevronDown className="h-3 w-3 text-gray-400 group-hover:text-gray-900 transition-transform group-hover:rotate-180" />
              </button>
              
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-[100] scale-95 group-hover:scale-100 origin-top-right">
                <div className="px-4 py-3 border-b border-gray-50 mb-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Sesión Activa</p>
                  <p className="text-xs font-bold text-gray-900 truncate">{session?.user?.email}</p>
                </div>
                
                <Link href="/account" className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors">
                  <User className="h-4 w-4" /> Mi Cuenta
                </Link>
                
                <button 
                  onClick={() => signOut()}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors mt-1"
                >
                  <LogIn className="h-4 w-4 rotate-180" /> Cerrar Sesión Segura
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatBox label="Audit Stream" val={data.auditLogs.length} icon={Database} color="text-blue-600" bg="bg-blue-50" />
          <StatBox label="Excl. Críticas" val={data.errorLogs.filter(e => !e.resolved).length} icon={ShieldAlert} color="text-red-600" bg="bg-red-50" />
          <StatBox label="Inicios de Sesión" val={data.loginHistory.filter(l => l.success && l.event_type === 'LOGIN').length} icon={ShieldCheck} color="text-green-600" bg="bg-green-50" />
          <StatBox label="Alerta de Accesos" val={data.loginHistory.filter(l => !l.success).length} icon={Key} color="text-orange-600" bg="bg-orange-50" />
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div className="flex">
              <TabButton active={activeTab === 'logs'} onClick={() => { setActiveTab('logs'); setExpandedRow(null); }} icon={Terminal} label="Auditoría" />
              <TabButton active={activeTab === 'errors'} onClick={() => { setActiveTab('errors'); setExpandedRow(null); }} icon={Bug} label="Errores" />
              <TabButton active={activeTab === 'logins'} onClick={() => { setActiveTab('logins'); setExpandedRow(null); }} icon={LogIn} label="Logins" />
            </div>
          </div>

          <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-420px)] custom-scrollbar min-h-[500px]">
            <table className="w-full text-left border-collapse">
              <thead className="text-[11px] font-bold uppercase tracking-widest text-gray-400 border-b border-gray-100 sticky top-0 bg-white z-10 shadow-sm">
                <tr>
                  <th className="px-6 py-4">Línea de Tiempo</th>
                  <th className="px-6 py-4">Identidad / Nodo</th>
                  <th className="px-6 py-4">Clasificación</th>
                  <th className="px-6 py-4">Contexto Profundo</th>
                  <th className="px-6 py-4 text-right">Análisis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {isLoading ? (
                  <LoadingState />
                ) : currentData.length === 0 ? (
                  <EmptyState />
                ) : activeTab === "logs" ? (
                  (currentData as AuditLog[]).map(log => (
                    <AuditRow key={log.id} log={log} isExpanded={expandedRow === log.id} onToggle={() => setExpandedRow(expandedRow === log.id ? null : log.id)} />
                  ))
                ) : activeTab === "errors" ? (
                  (currentData as ErrorLog[]).map(error => (
                    <ErrorRow key={error.id} error={error} isExpanded={expandedRow === error.id} onToggle={() => setExpandedRow(expandedRow === error.id ? null : error.id)} />
                  ))
                ) : (
                  (currentData as LoginHistory[]).map(login => (
                    <LoginRow key={login.id} login={login} isExpanded={expandedRow === login.id} onToggle={() => setExpandedRow(expandedRow === login.id ? null : login.id)} />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

function AuditRow({ log, isExpanded, onToggle }: { log: AuditLog, isExpanded: boolean, onToggle: () => void }) {
  return (
    <>
      <tr className={`group cursor-pointer transition-colors ${isExpanded ? 'bg-blue-50/50' : 'hover:bg-gray-50'}`} onClick={onToggle}>
        <td className="px-6 py-5 whitespace-nowrap"><Timestamp date={log.createdAt} /></td>
        <td className="px-6 py-5"><Identity email={log.userEmail} ip={log.ipAddress} /></td>
        <td className="px-6 py-5"><Badge label={log.action} status={log.status} /></td>
        <td className="px-6 py-5"><EntityInfo type={log.entity} id={log.entityId} /></td>
        <td className="px-6 py-5 text-right"><ExpandIcon active={isExpanded} /></td>
      </tr>
      {isExpanded && (
        <tr>
          <td colSpan={5} className="bg-gray-50/80 p-10 animate-in fade-in slide-in-from-top-1">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-6">
                <SubHeader icon={Shield} label="Datos de Auditoría Forense" color="text-blue-700" />
                <div className="grid grid-cols-2 gap-6">
                  <MetaItem icon={Globe} label="IP de Origen" val={log.ipAddress} />
                  <MetaItem icon={User} label="Perfil de Usuario" val={log.userEmail || "Sistema Automático"} />
                  <MetaItem icon={Clock} label="Precisión Temporal" val={new Date(log.createdAt).toISOString()} className="col-span-2" />
                  <MetaItem icon={Smartphone} label="Agente del Sistema (User Agent)" val={log.userAgent} className="col-span-2" />
                  <MetaItem icon={Hash} label="ID Universal de Log" val={log.id} className="col-span-2" />
                </div>
                {log.error && <ErrorBox error={log.error} />}
              </div>
              <div className="space-y-6">
                <SubHeader icon={Cpu} label="Inspector de Transacciones" color="text-indigo-700" />
                <DiffViewer oldValue={log.oldValue} newValue={log.newValue} />
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function ErrorRow({ error, isExpanded, onToggle }: { error: ErrorLog, isExpanded: boolean, onToggle: () => void }) {
  return (
    <>
      <tr className={`group cursor-pointer transition-colors ${isExpanded ? 'bg-red-50/50' : 'hover:bg-gray-50'}`} onClick={onToggle}>
        <td className="px-6 py-5 whitespace-nowrap"><Timestamp date={error.timestamp} /></td>
        <td className="px-6 py-5"><Identity email={null} ip={error.ip_address} /></td>
        <td className="px-6 py-5"><Badge label={error.error_type} status={error.severity} isSeverity /></td>
        <td className="px-6 py-5"><EntityInfo type="Endpoint de Petición" id={`${error.request_method || '---'} ${error.request_path || '---'}`} /></td>
        <td className="px-6 py-5 text-right"><ExpandIcon active={isExpanded} /></td>
      </tr>
      {isExpanded && (
        <tr>
          <td colSpan={5} className="bg-red-50/30 p-10 animate-in fade-in slide-in-from-top-1">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-6">
                <SubHeader icon={AlertTriangle} label="Análisis Crítico de Excepción" color="text-red-700" />
                <div className="grid grid-cols-2 gap-6">
                  <MetaItem icon={Globe} label="IP del Dispositivo" val={error.ip_address} />
                  <MetaItem icon={Server} label="Nivel de Severidad" val={error.severity} />
                  <MetaItem icon={Clock} label="Ocurrencia" val={new Date(error.timestamp).toLocaleString()} />
                  <MetaItem icon={AlertTriangle} label="Estado de Resolución" val={error.resolved ? "Resuelto" : "PENDIENTE"} color={error.resolved ? 'text-green-600' : 'text-red-600'} />
                  {error.resolved && (
                    <>
                      <MetaItem icon={User} label="Resuelto por" val={error.resolved_by || "Admin/Sistema"} />
                      <MetaItem icon={Clock} label="Fecha de Resolución" val={error.resolved_at ? new Date(error.resolved_at).toLocaleString() : '---'} />
                    </>
                  )}
                </div>
                <div className="p-4 bg-white border border-red-100 rounded-xl shadow-sm">
                  <p className="text-[10px] font-bold text-red-600 uppercase mb-2">Mensaje del Desarrollador:</p>
                  <p className="text-sm text-gray-900 font-bold leading-relaxed">{error.error_message}</p>
                </div>
              </div>
              <div className="space-y-6">
                <SubHeader icon={Terminal} label="Traza Completa (Stack Trace)" color="text-gray-700" />
                <div className="bg-gray-900 rounded-xl p-5 text-gray-300 font-mono text-[10px] overflow-auto max-h-[400px] border border-white/5 shadow-2xl custom-scrollbar">
                  <pre className="whitespace-pre-wrap">{error.stack_trace || "No se capturó la traza de ejecución para esta excepción."}</pre>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function LoginRow({ login, isExpanded, onToggle }: { login: LoginHistory, isExpanded: boolean, onToggle: () => void }) {
  return (
    <>
      <tr className={`group cursor-pointer transition-colors ${isExpanded ? 'bg-green-50/50' : 'hover:bg-gray-50'}`} onClick={onToggle}>
        <td className="px-6 py-5 whitespace-nowrap"><Timestamp date={login.timestamp} /></td>
        <td className="px-6 py-5"><Identity email={login.email} ip={login.ip_address} /></td>
        <td className="px-6 py-5"><Badge label={login.event_type} status={login.success ? 'SUCCESS' : 'FAILED'} /></td>
        <td className="px-6 py-5"><EntityInfo type="Geolocalización" id={login.location_city ? `${login.location_city}, ${login.location_country}` : 'Pendiente de Análisis...'} /></td>
        <td className="px-6 py-5 text-right"><ExpandIcon active={isExpanded} /></td>
      </tr>
      {isExpanded && (
        <tr>
          <td colSpan={5} className="bg-green-50/30 p-10 animate-in fade-in slide-in-from-top-1">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-6">
                <SubHeader icon={Key} label="Inteligencia de Acceso y Red" color="text-green-700" />
                <div className="grid grid-cols-2 gap-6">
                  <MetaItem icon={MapPin} label="Ubicación Detectada" val={login.location_city ? `${login.location_city}, ${login.location_country}` : 'Geolocalización no disponible'} />
                  <MetaItem icon={Globe} label="Nodo de Conexión (IP)" val={login.ip_address} />
                  <MetaItem icon={Clock} label="ID de Sesión Tentativa" val={login.id} className="col-span-2" />
                  <MetaItem icon={Smartphone} label="Huella Digital del Navegador" val={login.user_agent} className="col-span-2" />
                  {login.user_id && <MetaItem icon={User} label="ID de Usuario Sistema" val={login.user_id} className="col-span-2" />}
                </div>
              </div>
              <div className="space-y-6">
                <SubHeader icon={ShieldCheck} label="Análisis de Integridad" color="text-blue-700" />
                <div className={`p-8 rounded-2xl border-2 ${login.success ? 'bg-white border-green-500/20 shadow-green-500/5 shadow-xl' : 'bg-red-50 border-red-500/20 shadow-red-500/5 shadow-xl'}`}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`p-3 rounded-xl shadow-lg ${login.success ? 'bg-green-600 text-white shadow-green-600/30' : 'bg-red-600 text-white shadow-red-600/30'}`}>
                      {login.success ? <ShieldCheck className="h-6 w-6" /> : <ShieldAlert className="h-6 w-6" />}
                    </div>
                    <div>
                      <span className={`text-xl font-black ${login.success ? 'text-green-700' : 'text-red-700'}`}>
                        ACCESO {login.success ? 'AUTORIZADO' : 'FALLIDO'}
                      </span>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] leading-none mt-1">Status de Seguridad</p>
                    </div>
                  </div>
                  {!login.success && (
                    <div className="mt-6 p-4 bg-white/60 border border-red-100 rounded-xl">
                      <p className="text-[10px] font-bold text-red-500 uppercase mb-1">Causa del Rechazo:</p>
                      <p className="text-sm font-bold text-gray-800">{login.failure_reason || "Causa no especificada / Timeout de seguridad"}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// Atomic Components
function Timestamp({ date }: { date: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-gray-900 text-sm font-bold">{new Date(date).toLocaleDateString("es-ES")}</span>
      <span className="text-[10px] font-mono text-gray-400 font-black uppercase tracking-tighter">{new Date(date).toLocaleTimeString("es-ES")}</span>
    </div>
  );
}

function Identity({ email, ip }: { email: string | null, ip: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black border-2 ${email ? 'bg-white border-blue-500/10 text-blue-600 shadow-sm' : 'bg-gray-100 border-gray-200 text-gray-400'}`}>
        {email ? email[0].toUpperCase() : <Activity className="h-5 w-5" />}
      </div>
      <div className="flex flex-col min-w-0">
        <span className="text-sm text-gray-900 font-black truncate leading-tight">{email || "Servicio / Root"}</span>
        <span className="text-[11px] font-mono text-gray-500 tabular-nums font-medium">{ip}</span>
      </div>
    </div>
  );
}

function Badge({ label, status, isSeverity = false }: { label: string, status: string, isSeverity?: boolean }) {
  const colorMap: any = {
    SUCCESS: 'bg-green-50 border-green-200 text-green-700',
    CREATE: 'bg-green-50 border-green-200 text-green-700',
    UPDATE: 'bg-blue-50 border-blue-200 text-blue-700',
    DELETE: 'bg-red-50 border-red-200 text-red-700',
    FAILED: 'bg-red-50 border-red-200 text-red-700',
    CRITICAL: 'bg-red-600 border-red-700 text-white',
    HIGH: 'bg-red-100 border-red-200 text-red-800',
    MEDIUM: 'bg-orange-50 border-orange-200 text-orange-700',
    LOW: 'bg-gray-100 border-gray-200 text-gray-600'
  };
  return (
    <span className={`text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-widest border-2 ${colorMap[status] || 'bg-gray-50 border-gray-200 text-gray-600'}`}>
      {label}
    </span>
  );
}

function EntityInfo({ type, id }: any) {
  return (
    <div className="flex flex-col">
      <span className="text-sm text-gray-700 font-bold">{type}</span>
      <span className="text-[10px] font-mono text-gray-400 leading-none mt-1 max-w-[200px] truncate font-medium">{id || 'Sistema Central'}</span>
    </div>
  );
}

function DiffViewer({ oldValue, newValue }: any) {
  if (!oldValue && !newValue) return <div className="text-gray-400 text-xs italic py-12 text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">No se detectaron mutaciones de estado para este evento.</div>;
  return (
    <div className="bg-white border-2 border-gray-100 rounded-2xl p-6 shadow-inner max-h-[400px] overflow-auto custom-scrollbar font-mono text-[10px]">
      {oldValue && (
        <div className="mb-6">
          <p className="text-red-500 font-black text-[9px] mb-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full" /> ESTADO ANTERIOR (SNAPSHOT)
          </p>
          <div className="bg-red-50/20 p-4 rounded-xl border border-red-100/50">
            <pre className="text-gray-500 whitespace-pre-wrap leading-relaxed">{JSON.stringify(oldValue, null, 2)}</pre>
          </div>
        </div>
      )}
      {newValue && (
        <div>
          <p className="text-green-600 font-black text-[9px] mb-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full" /> ESTADO POST-EJECUCIÓN
          </p>
          <div className="bg-green-50/20 p-4 rounded-xl border border-green-100/50">
            <pre className="text-gray-800 font-bold whitespace-pre-wrap leading-relaxed">{JSON.stringify(newValue, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  );
}

function MetaItem({ icon: Icon, label, val, className = "", color = "text-gray-900" }: any) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <span className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] block leading-none">{label}</span>
      <div className="flex items-center gap-2.5">
        <div className="p-2 bg-gray-100 rounded-lg group-hover:bg-white transition">
          <Icon className="h-3.5 w-3.5 text-gray-500" />
        </div>
        <span className={`text-[11px] font-mono break-all font-bold ${color}`}>{val || "Dato no persistido"}</span>
      </div>
    </div>
  );
}

function StatBox({ label, val, icon: Icon, color, bg }: any) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 cursor-default group">
      <div className="flex justify-between items-start mb-4">
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">{label}</span>
        <div className={`p-2.5 ${bg} rounded-xl ${color} shadow-sm group-hover:scale-110 transition-transform`}><Icon className="h-5 w-5" /></div>
      </div>
      <div className="text-4xl font-black text-gray-900 tracking-tighter">{val}</div>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={`px-10 py-6 text-xs font-black transition-all flex items-center gap-2.5 border-b-2 ${active ? 'text-blue-600 border-blue-600 bg-blue-50/30' : 'text-gray-400 border-transparent hover:text-gray-700 hover:bg-gray-100'}`}
    >
      <Icon className={`h-5 w-5 ${active ? 'animate-pulse' : ''}`} />
      {label}
    </button>
  );
}

function LoadingState() {
  return (
    <tr>
      <td colSpan={5} className="py-24 text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gray-100 border-t-blue-600 rounded-full animate-spin shadow-inner" />
          <span className="text-[10px] font-mono text-gray-400 font-black uppercase tracking-widest">Desencriptando Inteligencia Forense...</span>
        </div>
      </td>
    </tr>
  );
}

function EmptyState() {
  return (
    <tr>
      <td colSpan={5} className="py-24 text-center text-gray-400 font-mono italic text-sm border-2 border-dashed border-gray-100 rounded-3xl m-10">Búsqueda sin resultados en el perímetro de seguridad.</td>
    </tr>
  );
}

function ErrorBox({ error }: { error: string }) {
  return (
    <div className="p-6 bg-red-50/50 border-2 border-red-100 rounded-2xl shadow-inner">
      <p className="text-[10px] font-black text-red-600 uppercase mb-2 leading-none flex items-center gap-2"><AlertTriangle className="h-3 w-3" /> Excepción de Transacción:</p>
      <p className="text-xs font-mono text-red-800 leading-relaxed font-bold break-all">{error}</p>
    </div>
  );
}

function ExpandIcon({ active }: { active: boolean }) {
  return (
    <div className={`p-2.5 rounded-xl transition-all shadow-sm ${active ? 'bg-blue-600 text-white rotate-90' : 'bg-gray-100 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600'}`}>
      <ChevronRight className="h-4 w-4" />
    </div>
  );
}

function SubHeader({ icon: Icon, label, color }: any) {
  return (
    <div className={`flex items-center gap-3 ${color} font-black text-xs uppercase tracking-[0.25em] border-b-2 border-gray-100 pb-4 mb-6`}>
      <Icon className="h-5 w-5" />
      {label}
    </div>
  );
}

const ShieldAlert = (props: any) => <AlertTriangle {...props} />;