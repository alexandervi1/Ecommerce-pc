"use client";

import { useState } from "react";
import { Grid, List, Monitor } from "lucide-react";
import { ProductCard } from "./product-card";
import { EmptyState } from "@/components/ui/empty-state";
import { CompareToolbar } from "@/components/compare/compare-toolbar";

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  description: string | null;
  stock: number;
  isFeatured: boolean;
  image: string | null;
  categoryId: string | null;
  category?: { name: string; slug: string } | null;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface ProductCatalogueProps {
  products: Product[];
  categories: Category[];
}

export function ProductCatalogue({ products: initialProducts, categories }: ProductCatalogueProps) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [sortBy, setSortBy] = useState<string>("featured");

  // Infinite Scroll State
  const [products, setProducts] = useState(initialProducts);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const loadMore = async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    try {
      const nextPage = page + 1;
      const res = await fetch(`/api/products?page=${nextPage}&pageSize=12`);
      if (res.ok) {
        const data = await res.json();
        if (data.products.length < 12) {
          setHasMore(false);
        }
        setProducts(prev => [...prev, ...data.products]);
        setPage(nextPage);
      }
    } catch (error) {
      console.error("Error loading more products:", error);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesCategory = !selectedCategory || p.categoryId === selectedCategory;
    const matchesPrice = p.price >= priceRange[0] && p.price <= priceRange[1];
    return matchesCategory && matchesPrice;
  }).sort((a, b) => {
    if (sortBy === "price-low") return a.price - b.price;
    if (sortBy === "price-high") return b.price - a.price;
    if (sortBy === "newest") return new Date(b.id).getTime() - new Date(a.id).getTime(); // Assuming ID has temporal order or use createdAt if available
    return a.isFeatured === b.isFeatured ? 0 : a.isFeatured ? -1 : 1;
  });

  return (
    <div className="flex flex-col lg:flex-row gap-8 w-full">
      {/* Sidebar Filters */}
      <aside className="lg:w-64 flex-shrink-0 space-y-6">
        {/* Categorías */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Monitor className="h-4 w-4 text-blue-600" />
            </div>
            <h2 className="font-bold text-gray-900">Categorías</h2>
          </div>
          
          <ul className="space-y-6">
            <li>
              <button
                onClick={() => setSelectedCategory(null)}
                className={`w-full flex justify-between items-center px-3 py-2 rounded-xl text-sm transition ${!selectedCategory ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-500/20' : 'text-gray-500 hover:bg-gray-50'}`}
              >
                <div className="flex items-center gap-2">
                  <Grid className="h-4 w-4" />
                  <span>Todos los productos</span>
                </div>
                <span className={!selectedCategory ? 'text-blue-200' : 'text-gray-300'}>{products.length}</span>
              </button>
            </li>

            {/* Render Groups */}
            {[
              { 
                label: "EQUIPOS PREENSAMBLADOS", 
                slugs: ["gaming-pc", "workstations", "servidores", "pc-gamer", "oficina-pc"] 
              },
              {
                label: "PORTÁTILES",
                slugs: ["laptops", "notebooks", "macbooks"]
              },
              { 
                label: "COMPONENTES", 
                slugs: ["procesadores", "placas-base", "memorias-ram", "tarjetas-graficas", "almacenamiento", "fuentes-poder", "gabinetes", "refrigeracion"] 
              },
              { 
                label: "PERIFÉRICOS", 
                slugs: ["monitores", "teclados", "mouses", "perifericos", "audio", "impresoras", "escaners", "usb-hub", "microfonos"] 
              },
              { 
                label: "REDES", 
                slugs: ["redes", "routers", "switches", "access-points", "cables-red", "modems"] 
              },
              { 
                label: "SEGURIDAD Y VIGILANCIA", 
                slugs: ["camaras", "seguridad", "dvr", "nvr", "alarmas", "sensores"] 
              },
              { 
                label: "SOFTWARE", 
                slugs: ["software-licencias", "licencias"] 
              },
              { 
                label: "MOBILIARIO", 
                slugs: ["sillas-gaming", "sillas-gamer", "sillas-oficina"] 
              }
            ].map(group => {
              const groupCategories = categories.filter(cat => group.slugs.includes(cat.slug) && products.some(p => p.categoryId === cat.id));
              if (groupCategories.length === 0) return null;

              return (
                <li key={group.label} className="space-y-2">
                  <h3 className="px-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">{group.label}</h3>
                  <ul className="space-y-1">
                    {groupCategories.map((category) => {
                      const count = products.filter(p => p.categoryId === category.id).length;
                      const isActive = selectedCategory === category.id;
                      
                      return (
                        <li key={category.id}>
                          <button
                            onClick={() => setSelectedCategory(category.id)}
                            className={`w-full flex justify-between items-center px-3 py-2 rounded-xl text-sm transition ${isActive ? 'bg-blue-50 text-blue-600 font-bold border-l-4 border-blue-600 rounded-l-none' : 'text-gray-500 hover:bg-gray-50'}`}
                          >
                            <span className="truncate mr-2">{category.name}</span>
                            <span className={isActive ? 'text-blue-600/50' : 'text-gray-300'}>{count}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}

            {/* Other Categories not in groups */}
            {(() => {
              const groupedSlugs = [
                "laptops", "workstations", "gaming-pc", "servidores", "pc-gamer", "oficina-pc", 
                "procesadores", "placas-base", "memorias-ram", "tarjetas-graficas", "almacenamiento", "fuentes-poder", "gabinetes", "refrigeracion", 
                "monitores", "teclados", "mouses", "perifericos", "audio", "impresoras", "escaners", "usb-hub", "microfonos", 
                "redes", "routers", "switches", "access-points", "cables-red", "modems",
                "camaras", "seguridad", "dvr", "nvr", "alarmas", "sensores",
                "software-licencias", "licencias", 
                "sillas-gaming", "sillas-gamer", "sillas-oficina"
              ];
              const otherCategories = categories.filter(cat => !groupedSlugs.includes(cat.slug) && products.some(p => p.categoryId === cat.id));
              
              if (otherCategories.length === 0) return null;

              return (
                <li className="space-y-2 pt-4 border-t border-gray-50">
                   <h3 className="px-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">OTROS</h3>
                   <ul className="space-y-1">
                    {otherCategories.map((category) => {
                      const count = products.filter(p => p.categoryId === category.id).length;
                      const isActive = selectedCategory === category.id;
                      return (
                        <li key={category.id}>
                          <button
                            onClick={() => setSelectedCategory(category.id)}
                            className={`w-full flex justify-between items-center px-3 py-2 rounded-xl text-sm transition ${isActive ? 'bg-blue-50 text-blue-600 font-bold border-l-4 border-blue-600 rounded-l-none' : 'text-gray-500 hover:bg-gray-50'}`}
                          >
                            <span className="truncate mr-2">{category.name}</span>
                            <span className={isActive ? 'text-blue-600/50' : 'text-gray-300'}>{count}</span>
                          </button>
                        </li>
                      );
                    })}
                   </ul>
                </li>
              );
            })()}
          </ul>
        </div>

        {/* Rango de Precio */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-900 mb-4 text-sm">Rango de Precio</h3>
          <div className="space-y-4">
            <input 
              type="range" 
              min="0" 
              max="5000" 
              step="100"
              value={priceRange[1]}
              onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
              className="w-full accent-blue-600"
            />
            <div className="flex items-center justify-between text-xs font-bold text-gray-400">
              <span>$0</span>
              <span className="text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">${priceRange[1]}</span>
            </div>
          </div>
        </div>

        {/* Info adicional o Promo */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white shadow-xl shadow-blue-500/20">
          <h4 className="font-bold mb-2">¿Necesitas ayuda?</h4>
          <p className="text-xs text-blue-100 mb-4 leading-relaxed">Nuestros expertos te ayudan a elegir los mejores componentes.</p>
          <button className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition">
            HABLAR CON UN ASESOR
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-col sm:flex-row items-center gap-4 justify-between">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <p className="text-gray-500 text-sm whitespace-nowrap">
              <span className="font-bold text-gray-900">{filteredProducts.length}</span> resultados
            </p>
            <div className="h-4 w-px bg-gray-200 hidden sm:block" />
            <CompareToolbar />
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs font-bold bg-gray-50 border-none rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="featured">DESTACADOS</option>
              <option value="price-low">PRECIO: MÁS BAJO</option>
              <option value="price-high">PRECIO: MÁS ALTO</option>
              <option value="newest">NOVEDADES</option>
            </select>

            <div className="flex items-center gap-1 bg-gray-50 p-1 rounded-xl">
              <button 
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-lg transition ${viewMode === "grid" ? "bg-white shadow-sm text-blue-600" : "text-gray-400 hover:text-gray-600"}`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button 
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg transition ${viewMode === "list" ? "bg-white shadow-sm text-blue-600" : "text-gray-400 hover:text-gray-600"}`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <EmptyState
            icon={Monitor}
            title="No se encontraron productos"
            description="Intenta ajustar los filtros de búsqueda o el rango de precio."
          />
        ) : (
          <div className={viewMode === "grid" 
            ? "grid sm:grid-cols-2 xl:grid-cols-3 gap-6" 
            : "flex flex-col gap-4"
          }>
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} viewMode={viewMode} />
            ))}
          </div>
        )}

        {hasMore && !selectedCategory && (
          <div className="mt-12 flex justify-center">
             <button
                onClick={loadMore}
                disabled={isLoadingMore}
                className="bg-white border-2 border-blue-600 text-blue-600 px-8 py-3 rounded-2xl font-bold hover:bg-blue-600 hover:text-white transition-all shadow-lg shadow-blue-500/10 disabled:opacity-50 flex items-center gap-2"
             >
                {isLoadingMore ? (
                   <>
                     <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                     CARGANDO...
                   </>
                ) : (
                   "MOSTRAR MÁS PRODUCTOS"
                )}
             </button>
          </div>
        )}
      </div>
    </div>
  );
}
