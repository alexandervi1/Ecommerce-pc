"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Cpu, Monitor, CircuitBoard, MemoryStick, HardDrive, Zap, Box, Fan, Check, Loader2, Trash2, AlertTriangle, XCircle } from "lucide-react";
import { validateBuild, calculatePowerConsumption } from "@/lib/compatibility";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/components/cart/cart-context";
import { SmartImage } from "@/components/ui/smart-image";
import { checkCPUCompatibility, checkRAMCompatibility, checkCoolerCompatibility, checkGPUCompatibility } from "@/lib/compatibility";

interface ComponentCategory {
  id: string;
  name: string;
  slug: string;
  type: string;
  icon: string;
  isRequired: boolean;
}

interface Component {
  id: string;
  name: string;
  brand: string;
  model: string;
  price: number;
  specifications: Record<string, unknown>;
  socketType?: string | null;
  wattage?: number | null;
  image?: string | null;
}

const componentIcons: Record<string, React.ReactNode> = {
  CPU: <Cpu className="h-6 w-6" />,
  GPU: <Monitor className="h-6 w-6" />,
  MOTHERBOARD: <CircuitBoard className="h-6 w-6" />,
  RAM: <MemoryStick className="h-6 w-6" />,
  STORAGE: <HardDrive className="h-6 w-6" />,
  PSU: <Zap className="h-6 w-6" />,
  CASE: <Box className="h-6 w-6" />,
  COOLING: <Fan className="h-6 w-6" />,
};

export default function BuildPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addToCart } = useCart();
  const { data: session, status: sessionStatus } = useSession();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedComponents, setSelectedComponents] = useState<Record<string, Component | null>>({});
  const [categories, setCategories] = useState<ComponentCategory[]>([]);
  const [componentsCache, setComponentsCache] = useState<Record<string, Component[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [buildName, setBuildName] = useState("Mi PC Personalizada");
  const [ivaRate, setIvaRate] = useState<number>(15);

  // Carga inicial optimizada (Paralelismo)
  useEffect(() => {
    if (sessionStatus === "unauthenticated") {
      router.push("/login?redirect=/build");
      return;
    }

    if (sessionStatus === "authenticated") {
      const loadInitialData = async () => {
        setIsLoading(true);
        try {
          const [settingsRes, categoriesRes] = await Promise.all([
            fetch("/api/settings").then(res => res.json()),
            fetch("/api/components/categories").then(res => res.json())
          ]);

          if (settingsRes.iva_rate) {
            setIvaRate(parseFloat(settingsRes.iva_rate) || 15);
          }
          
          const filteredCats = categoriesRes.filter((c: ComponentCategory) => 
            ["CPU", "MOTHERBOARD", "RAM", "STORAGE", "PSU", "CASE"].includes(c.type)
          );
          setCategories(filteredCats);
        } catch (err) {
          console.error("Error loading initial data:", err);
        } finally {
          setIsLoading(false);
        }
      };
      
      loadInitialData();
    }
  }, [sessionStatus, router]);

  useEffect(() => {
    const loadBuildId = searchParams.get("load");
    if (loadBuildId) {
      fetch(`/api/builds?buildId=${loadBuildId}`)
        .then(res => res.json())
        .then(data => {
          if (data.components?.length > 0) {
            const loadedComponents: Record<string, Component> = {};
            data.components.forEach((comp: { id: string; name: string; brand: string; model: string; price: number; specifications: Record<string, unknown>; type: string }) => {
              loadedComponents[comp.type] = {
                id: comp.id,
                name: comp.name,
                brand: comp.brand,
                model: comp.model,
                price: comp.price,
                specifications: comp.specifications,
              };
            });
            setSelectedComponents(loadedComponents);
            setBuildName(data.name || "Mi PC Personalizada");
          }
        })
        .catch(console.error);
    }
  }, [searchParams]);

  const requiredTypes = ["CPU", "MOTHERBOARD", "RAM", "STORAGE", "PSU", "CASE"];

  const startBuilding = () => {
    if (sessionStatus === "unauthenticated") {
      router.push("/login?redirect=/build");
      return;
    }
    setCurrentStep(1);
  };

  const fetchComponents = useCallback(async (categoryId: string, type: string) => {
    // Usar caché si ya tenemos los componentes para este tipo
    if (componentsCache[type]) return;
    
    setIsLoading(true);
    try {
      const res = await fetch(`/api/components?categoryId=${categoryId}`);
      const data = await res.json();
      setComponentsCache(prev => ({ ...prev, [type]: data }));
    } catch (err) {
      console.error("Error fetching components:", err);
    } finally {
      setIsLoading(false);
    }
  }, [componentsCache]);

  // Filtrado reactivo en lugar de fetch manual con filtros
  const filteredComponents = useMemo(() => {
    const result: Record<string, Component[]> = {};
    
    Object.keys(componentsCache).forEach(type => {
      let data = componentsCache[type];
      
      if (type === 'MOTHERBOARD' && selectedComponents['CPU']) {
        const cpuSocket = selectedComponents['CPU']?.specifications?.socket as string | undefined;
        if (cpuSocket) {
          data = data.filter(mb => mb.specifications?.socket === cpuSocket);
        }
      }
      
      if (type === 'RAM' && selectedComponents['MOTHERBOARD']) {
        const mbMemoryType = selectedComponents['MOTHERBOARD']?.specifications?.memoryType as string | undefined;
        if (mbMemoryType) {
          data = data.filter(ram => ram.specifications?.memoryType === mbMemoryType);
        }
      }
      
      if (type === 'GPU' && selectedComponents['CASE']) {
        const maxLength = selectedComponents['CASE']?.specifications?.maxGPULength as number | undefined;
        if (maxLength) {
          data = data.filter(gpu => {
            const gpuLength = gpu.specifications?.length as number | undefined;
            return !gpuLength || gpuLength <= maxLength;
          });
        }
      }
      
      result[type] = data;
    });
    
    return result;
  }, [componentsCache, selectedComponents]);

  const selectComponent = (type: string, component: Component) => {
    setSelectedComponents(prev => {
      const newSelection = { ...prev, [type]: component };
      
      // Smart Conflict Resolution
      if (type === 'CPU') {
        const mb = newSelection['MOTHERBOARD'];
        if (mb && checkCPUCompatibility(component, mb)) {
          delete newSelection['MOTHERBOARD'];
          delete newSelection['RAM']; // RAM depends on Motherboard
        }
        const cooler = newSelection['COOLING'];
        if (cooler && checkCoolerCompatibility(cooler, component)) {
          delete newSelection['COOLING'];
        }
      }
      
      if (type === 'MOTHERBOARD') {
        const ram = newSelection['RAM'];
        if (ram && checkRAMCompatibility(ram, component)) {
          delete newSelection['RAM'];
        }
        // CPU check is handle in the CPU case mostly, but for completeness:
        const cpu = newSelection['CPU'];
        if (cpu && checkCPUCompatibility(cpu, component)) {
          delete newSelection['CPU'];
        }
      }

      if (type === 'CASE') {
        const gpu = newSelection['GPU'];
        if (gpu && checkGPUCompatibility(gpu, component)) {
          delete newSelection['GPU'];
        }
      }
      
      return newSelection;
    });

    // Auto-advance logic
    if (currentStep < categories.length) {
      setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, 300); // 300ms delay for a smoother transition
    }
  };

  const removeComponent = (type: string) => {
    setSelectedComponents((prev) => {
      const newState = { ...prev };
      delete newState[type];
      return newState;
    });
  };

  const subtotal = Object.values(selectedComponents).reduce(
    (sum, comp) => sum + Number(comp?.price || 0),
    0
  );
  
  const ivaAmount = subtotal * (ivaRate / 100);
  const totalPrice = subtotal + ivaAmount;

  const selectedCount = requiredTypes.filter(type => !!selectedComponents[type]).length;
  const totalRequired = requiredTypes.length;

  const compatibilityIssues = useMemo(() => {
    if (Object.keys(selectedComponents).length < 2) return [];
    return validateBuild(selectedComponents);
  }, [selectedComponents]);

  const totalPower = useMemo(() => {
    return calculatePowerConsumption(selectedComponents);
  }, [selectedComponents]);

  const hasCriticalIssues = compatibilityIssues.some(i => i.severity === 'error');

  const handleSaveBuild = async () => {
    if (!session) {
      router.push("/login?callbackUrl=/build");
      return;
    }

    setIsLoading(true);
    try {
      const componentIds = Object.values(selectedComponents)
        .filter(Boolean)
        .map((c) => c!.id);

      const res = await fetch("/api/builds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: buildName,
          componentIds,
        }),
      });

      if (res.status === 401) {
        router.push("/login?callbackUrl=/build");
        return;
      }

      if (res.ok) {
        const data = await res.json();
        // Agregar la build guardada al carrito global
        addToCart({
          buildId: data.id,
          name: data.name,
          price: data.totalPrice,
          image: selectedComponents['CASE']?.image || null,
          stock: 1,
        });

        router.push("/cart");
      } else {
        let errorMessage = "Error al guardar la build.";
        try {
          const errorData = await res.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          // Si no es JSON, mensaje genérico
        }
        alert(errorMessage);
      }
    } catch (error) {
      console.error("Error saving build:", error);
      alert("Error de conexión al guardar la build.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white border-b sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-900">Arma tu PC</h1>
          <p className="text-gray-600 mt-1">Selecciona los componentes para tu computadora ideal</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {currentStep === 0 && (
              <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Box className="h-10 w-10 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  ¿Listo para crear tu PC?
                </h2>
                <p className="text-gray-600 mb-8 max-w-lg mx-auto">
                  Selecciona los componentes uno por uno. Nuestro sistema te ayudará 
                  a elegir componentes compatibles para tu build.
                </p>
                <button
                  onClick={startBuilding}
                  className="bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-blue-700 transition"
                >
                  Comenzar
                </button>
              </div>
            )}

            {currentStep >= 1 && categories.length > 0 && (
              <div className="space-y-6">
                {/* Progress */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-gray-600">
                      {selectedCount} de {totalRequired} componentes seleccionados
                    </span>
                    <span className="text-sm font-medium text-blue-600">
                      {Math.round((selectedCount / totalRequired) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${(selectedCount / totalRequired) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Component Selection */}
                {categories.map((category, index) => {
                  const isSelected = !!selectedComponents[category.type];
                  const isExpanded = currentStep === index + 1;
                  
                  if (!isExpanded && isSelected && currentStep > index + 1) {
                    return (
                      <div
                        key={category.id}
                        className="bg-white rounded-xl shadow-sm p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-100 rounded-lg text-green-600">
                              <Check className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{category.name}</p>
                              <p className="text-sm text-gray-500">
                                {selectedComponents[category.type]!.name}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">
                              {formatPrice(selectedComponents[category.type]!.price)}
                            </p>
                            <button
                              onClick={() => removeComponent(category.type)}
                              className="text-sm text-red-600 hover:text-red-700"
                            >
                              Cambiar
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  
                  return (
                    <div
                      key={category.id}
                      className={`bg-white rounded-xl shadow-sm overflow-hidden ${
                        isExpanded ? "ring-2 ring-blue-500" : ""
                      }`}
                    >
                      <div className="p-6 border-b flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`h-12 w-12 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center ${
                          selectedComponents[category.type] ? "bg-white" : "bg-gray-100 text-gray-600"
                        }`}>
                          {selectedComponents[category.type] ? (
                            <SmartImage
                              src={selectedComponents[category.type]!.image || ""}
                              alt={selectedComponents[category.type]!.name}
                              className="object-cover"
                            />
                          ) : (
                            <div className="p-3 opacity-50">
                              {componentIcons[category.type]}
                            </div>
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{category.name}</h3>
                          {selectedComponents[category.type] ? (
                            <p className="text-sm text-green-600">
                              {selectedComponents[category.type]!.name}
                            </p>
                          ) : (
                            <p className="text-sm text-gray-500">Sin seleccionar</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {selectedComponents[category.type] && (
                          <span className="text-lg font-bold text-gray-900">
                            {formatPrice(selectedComponents[category.type]!.price)}
                          </span>
                        )}
                        {currentStep === index + 1 ? (
                          <button
                            onClick={() => {
                              if (selectedComponents[category.type]) {
                                removeComponent(category.type);
                              } else {
                                fetchComponents(category.id, category.type);
                              }
                            }}
                            className="text-blue-600 font-medium hover:text-blue-700"
                          >
                            {selectedComponents[category.type] ? "Cambiar" : "Seleccionar"}
                          </button>
                        ) : (
                          <span className="text-gray-400">
                            {selectedComponents[category.type] ? (
                              <Check className="h-5 w-5 text-green-500" />
                            ) : (
                              "→"
                            )}
                          </span>
                        )}
                      </div>
                    </div>

                    {currentStep === index + 1 && (
                      <div className="p-6">
                        {!componentsCache[category.type] ? (
                          <button
                            onClick={() => fetchComponents(category.id, category.type)}
                            className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-500 hover:text-blue-500 transition flex items-center justify-center gap-2"
                          >
                            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Cargar opciones..."}
                          </button>
                        ) : filteredComponents[category.type]?.length === 0 ? (
                          <p className="text-gray-500 text-center py-4">
                            No hay componentes compatibles disponibles
                          </p>
                        ) : (
                          <div className="grid md:grid-cols-2 gap-4">
                            {filteredComponents[category.type]?.map((comp) => (
                              <button
                                key={comp.id}
                                onClick={() => selectComponent(category.type, comp)}
                                className={`group rounded-xl border-2 text-left transition overflow-hidden flex flex-col ${
                                  selectedComponents[category.type]?.id === comp.id
                                    ? "border-blue-500 bg-blue-50/30"
                                    : "border-gray-100 hover:border-blue-200 bg-white"
                                }`}
                              >
                                <div className="aspect-video bg-gray-50 relative overflow-hidden border-b border-gray-100">
                                  <SmartImage 
                                    src={comp.image || ""} 
                                    alt={comp.name} 
                                    className="object-contain p-4 group-hover:scale-110 transition-transform duration-300"
                                  />
                                </div>
                                <div className="p-4 flex-1 flex flex-col">
                                  <div className="flex justify-between items-start mb-2 gap-2">
                                    <div className="min-w-0">
                                      <p className="font-semibold text-gray-900 truncate">{comp.name}</p>
                                      <p className="text-sm text-gray-500">{comp.brand}</p>
                                    </div>
                                    <span className="font-bold text-blue-600 whitespace-nowrap">
                                      {formatPrice(comp.price)}
                                    </span>
                                  </div>
                                {comp.specifications && (
                                  <div className="text-xs text-gray-500 mt-2">
                                    {Object.entries(comp.specifications)
                                      .slice(0, 3)
                                      .map(([key, val]) => (
                                        <span key={key} className="mr-2">
                                          {key}: {String(val)}
                                        </span>
                                      ))}
                                  </div>
                                )}
                                </div>
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Navigation */}
                        <div className="flex justify-between mt-6 pt-6 border-t">
                          <button
                            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                            disabled={currentStep === 1}
                            className="px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            ← Anterior
                          </button>
                          {currentStep < categories.length && (
                            <button
                              onClick={() => setCurrentStep(currentStep + 1)}
                              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                            >
                              Siguiente →
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

            {/* Compatibility Alerts */}
            {compatibilityIssues.length > 0 && (
              <div className="border-t pt-4 mt-4">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Compatibilidad</h4>
                <div className="space-y-2">
                  {compatibilityIssues.map((issue, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg text-sm ${
                        issue.severity === 'error'
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : "bg-yellow-50 text-yellow-700 border border-yellow-200"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {issue.severity === 'error' ? (
                          <XCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        )}
                        <p>{issue.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Power Consumption */}
            {totalPower > 0 && (
              <div className="border-t pt-4 mt-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Consumo estimado</span>
                  <span className="font-medium text-gray-900">{totalPower}W</span>
                </div>
              </div>
            )}
          </div>

            {/* Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-32">
              <h3 className="font-semibold text-gray-900 mb-4">Tu Build</h3>
              
              <div className="mb-4">
                <input
                  type="text"
                  value={buildName}
                  onChange={(e) => setBuildName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Nombre de tu build"
                />
              </div>

              <div className="space-y-3 mb-6">
                {categories.map((category, idx) => (
                  <div
                    key={category.id}
                    className={`flex items-center gap-3 py-2 ${
                      selectedComponents[category.type] ? "text-gray-900" : "text-gray-400"
                    }`}
                  >
                    <div className="flex-1 min-w-0 flex items-center gap-3">
                      <div className="h-10 w-10 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden relative">
                        {selectedComponents[category.type] ? (
                          <SmartImage
                            src={selectedComponents[category.type]!.image || ""}
                            alt={selectedComponents[category.type]!.name}
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full w-full opacity-30">
                            {componentIcons[category.type]}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm truncate font-medium">{category.name}</p>
                        {selectedComponents[category.type] ? (
                          <p className="text-xs text-gray-500 truncate">
                            {selectedComponents[category.type]!.name}
                          </p>
                        ) : (
                          <p className="text-xs">No seleccionado</p>
                        )}
                      </div>
                    </div>
                    {selectedComponents[category.type] && (
                      <button
                        onClick={() => {
                          removeComponent(category.type);
                          setCurrentStep(idx + 1);
                        }}
                        className="p-1 text-gray-400 hover:text-red-500 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Compatibility Alerts */}
              {compatibilityIssues.length > 0 && (
                <div className="border-t pt-4 mt-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Compatibilidad</h4>
                  <div className="space-y-2">
                    {compatibilityIssues.map((issue, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg text-sm ${
                          issue.severity === 'error'
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : "bg-yellow-50 text-yellow-700 border border-yellow-200"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          {issue.severity === 'error' ? (
                            <XCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          )}
                          <p>{issue.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Power Consumption */}
              {totalPower > 0 && (
                <div className="border-t pt-4 mt-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Consumo estimado</span>
                    <span className="font-medium text-gray-900">{totalPower}W</span>
                  </div>
                </div>
              )}

              <div className="border-t pt-4">
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="text-gray-900">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">IVA ({ivaRate}%)</span>
                    <span className="text-gray-900">{formatPrice(ivaAmount)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="font-medium text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-gray-900">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleSaveBuild}
                  disabled={selectedCount < totalRequired || isLoading || hasCriticalIssues}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed ${
                    hasCriticalIssues 
                      ? "bg-red-500 text-white hover:bg-red-600" 
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  {isLoading ? "Guardando..." : hasCriticalIssues ? "Corrige errores" : "Agregar al Carrito"}
                </button>

                <p className="text-xs text-gray-500 text-center mt-3">
                  {selectedCount < totalRequired
                    ? `Faltan ${totalRequired - selectedCount} componentes`
                    : hasCriticalIssues 
                      ? "Hay problemas de compatibilidad"
                      : "¡Build completo!"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
