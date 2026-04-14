"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { Package, Plus, Search, Edit, Trash2, Upload } from "lucide-react";
import { useDebounce } from "@/lib/hooks";
import { adminApi } from "@/lib/api";
import { Card, Button, Input, Badge, EmptyState, Modal, LoadingSpinner, SmartImage } from "@/components/ui";
import { formatPrice } from "@/lib/utils";

interface Component {
  id: string;
  name: string;
  brand: string;
  model: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  image: string | null;
  categoryId: string;
  categoryName: string | null;
  categoryType: string | null;
  specifications: Record<string, unknown>;
  socketType: string | null;
  wattage: number | null;
  isActive: boolean;
  isFeatured: boolean;
}

interface Category {
  id: string;
  name: string;
  type: string;
}

interface FormData {
  name: string;
  brand: string;
  model: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  categoryId: string;
  socketType: string;
  wattage: number | null;
  isActive: boolean;
  isFeatured: boolean;
}

const initialFormData: FormData = {
  name: "",
  brand: "",
  model: "",
  description: "",
  price: 0,
  stock: 0,
  image: "",
  categoryId: "",
  socketType: "",
  wattage: null,
  isActive: true,
  isFeatured: false,
};

export default function AdminProductsPage() {
  const [activeSource, setActiveSource] = useState<"components" | "products">("components");
  const [components, setComponents] = useState<Component[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 300);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const PAGE_SIZE = 25;

  const [editingComponent, setEditingComponent] = useState<Component | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [componentToDelete, setComponentToDelete] = useState<Component | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchCategories = useCallback(async () => {
    try {
      // Si el origen es 'products' (tienda), usamos el API de categorías de tienda
      // Si el origen es 'components', usamos el API de categorías de componentes
      const endpoint = activeSource === "components" ? "/api/categories" : "/api/categories/store";
      const res = await fetch(endpoint);
      const data = await res.json();
      if (Array.isArray(data)) {
        setCategories(data);
      } else {
        setCategories([]);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  }, [activeSource]);

  const fetchComponents = useCallback(async () => {
    setLoading(true);
    try {
      const offset = (page - 1) * PAGE_SIZE;
      const params = { 
        limit: PAGE_SIZE, 
        offset, 
        source: activeSource,
        ...(debouncedSearch ? { search: debouncedSearch } : {}) 
      };
      
      const response = await adminApi.products.list(params) as { items: Component[], total: number };
      
      if (response && Array.isArray(response.items)) {
        setComponents(response.items);
        setTotal(response.total);
      } else {
        setComponents([]);
        setTotal(0);
      }
    } catch (error) {
      console.error("Error fetching components:", error);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page, activeSource]);

  useEffect(() => {
    fetchCategories();
    fetchComponents();
  }, [fetchCategories, fetchComponents]);

  const openCreateModal = () => {
    setEditingComponent(null);
    setFormData(initialFormData);
    setIsModalOpen(true);
  };

  const openEditModal = (component: Component) => {
    setEditingComponent(component);
    setFormData({
      name: component.name,
      brand: component.brand,
      model: component.model,
      description: component.description || "",
      price: component.price,
      stock: component.stock,
      image: component.image || "",
      categoryId: component.categoryId,
      socketType: component.socketType || "",
      wattage: component.wattage,
      isActive: component.isActive,
      isFeatured: component.isFeatured,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editingComponent) {
        await adminApi.products.update(editingComponent.id, formData);
      } else {
        await adminApi.products.create(formData);
      }
      setIsModalOpen(false);
      fetchComponents();
    } catch (error) {
      console.error("Error saving component:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const data = new FormData();
    data.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });
      const result = await res.json();
      if (res.ok && result.url) {
        setFormData(prev => ({ ...prev, image: result.url }));
      } else {
        alert(result.error || "Error al subir la imagen");
      }
    } catch (error) {
      console.error("Error al subir la imagen:", error);
      alert("Error al subir la imagen");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDelete = async () => {
    if (!componentToDelete) return;
    setSaving(true);

    try {
      await adminApi.products.delete(componentToDelete.id);
      setIsDeleteModalOpen(false);
      setComponentToDelete(null);
      fetchComponents();
    } catch (error) {
      console.error("Error deleting component:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/admin" className="p-2 hover:bg-gray-100 rounded-lg transition">←</Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {activeSource === "components" ? "Gestionar Componentes" : "Gestionar Productos de Tienda"}
              </h1>
              <p className="text-gray-600">{total} {activeSource === "components" ? "componentes" : "productos"}</p>
            </div>
          </div>

          <div className="flex gap-4 mb-6 p-1 bg-gray-100 rounded-xl w-fit">
            <button 
              onClick={() => { setActiveSource("components"); setPage(1); }}
              className={`px-6 py-2 rounded-lg font-bold transition ${activeSource === "components" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            >
              Componentes PC
            </button>
            <button 
              onClick={() => { setActiveSource("products"); setPage(1); }}
              className={`px-6 py-2 rounded-lg font-bold transition ${activeSource === "products" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            >
              Accesorios / Muebles / Otros
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder={activeSource === "components" ? "Buscar componentes..." : "Buscar productos..."}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <Button onClick={openCreateModal} leftIcon={<Plus className="h-4 w-4" />}>
              {activeSource === "components" ? "Nuevo Componente" : "Nuevo Producto"}
            </Button>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner text="Cargando..." />
          </div>
        ) : components.length === 0 ? (
          <EmptyState
            icon={Package}
            title={activeSource === "components" ? "No hay componentes" : "No hay productos de tienda"}
            description="Crea tu primer elemento para empezar"
            actionLabel="Crear Nuevo"
            actionHref="#"
          />
        ) : (
          <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
             <p className="text-sm text-gray-600">
                Mostrando <span className="font-semibold text-gray-900">{components.length}</span> de <span className="font-semibold text-gray-900">{total}</span> {activeSource === "components" ? "componentes" : "productos"}
              </p>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setPage(prev => Math.max(1, prev - 1))}
                  disabled={page === 1}
                >
                  Anterior
                </Button>
                <div className="px-4 py-1.5 bg-white border border-gray-300 rounded-lg text-sm font-bold text-gray-900">
                  {page}
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setPage(prev => prev + 1)}
                  disabled={page * PAGE_SIZE >= total}
                >
                  Siguiente
                </Button>
              </div>
          </div>

          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Componente</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Categoría</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Precio</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {components.map((component) => (
                    <tr key={component.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                            {component.image ? (
                              <SmartImage 
                                src={component.image} 
                                alt={component.name} 
                                className="w-full h-full object-cover rounded-lg" 
                              />
                            ) : (
                              <Package className="h-6 w-6 text-gray-400" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{component.name}</p>
                            <p className="text-sm text-gray-500">{component.brand} {component.model}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-900">{component.categoryName || "Sin categoría"}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{formatPrice(component.price)}</p>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={component.stock > 5 ? "success" : component.stock > 0 ? "warning" : "error"}>
                          {component.stock} unidades
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Badge variant={component.isActive ? "success" : "default"}>
                            {component.isActive ? "Activo" : "Inactivo"}
                          </Badge>
                          {component.isFeatured && <Badge variant="info">Destacado</Badge>}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => openEditModal(component)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => {
                              setComponentToDelete(component);
                              setIsDeleteModalOpen(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="px-6 py-4 bg-gray-50 border-t flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Mostrando <span className="font-semibold text-gray-900">{components.length}</span> de <span className="font-semibold text-gray-900">{total}</span> {activeSource === "components" ? "componentes" : "productos"}
              </p>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setPage(prev => Math.max(1, prev - 1))}
                  disabled={page === 1}
                >
                  Anterior
                </Button>
                <div className="px-4 py-1.5 bg-white border border-gray-300 rounded-lg text-sm font-bold text-gray-900">
                  {page}
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setPage(prev => prev + 1)}
                  disabled={page * PAGE_SIZE >= total}
                >
                  Siguiente
                </Button>
              </div>
            </div>
          </Card>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingComponent ? "Editar Componente" : "Nuevo Componente"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Nombre"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Input
              label="Marca"
              value={formData.brand}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Modelo"
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
              <select
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Seleccionar categoría</option>
                {Array.isArray(categories) && categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Precio"
              type="number"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
              required
            />
            <Input
              label="Stock"
              type="number"
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Socket Type"
              value={formData.socketType}
              onChange={(e) => setFormData({ ...formData, socketType: e.target.value })}
              placeholder="AM4, LGA1700, etc."
            />
            <Input
              label="Wattage"
              type="number"
              value={formData.wattage || ""}
              onChange={(e) => setFormData({ ...formData, wattage: e.target.value ? parseInt(e.target.value) : null })}
              placeholder="Consumo en watts"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Imagen</label>
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="URL de la imagen o subir archivo..."
                />
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleImageUpload}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
                leftIcon={<Upload className="h-4 w-4" />}
              >
                {uploadingImage ? "Subiendo..." : "Subir Imagen"}
              </Button>
            </div>
              <div className="mt-2 w-32 h-32 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center border border-gray-200">
                <SmartImage 
                  src={formData.image} 
                  alt="Vista previa" 
                  className="max-w-full max-h-full object-contain" 
                />
              </div>
          </div>

          <div className="flex gap-6">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="rounded"
              />
              <span className="text-sm text-gray-700">Activo</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isFeatured}
                onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                className="rounded"
              />
              <span className="text-sm text-gray-700">Destacado</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={saving}>
              {editingComponent ? "Guardar Cambios" : "Crear Componente"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirmar Eliminación"
        size="sm"
      >
        <p className="text-gray-600 mb-6">
          ¿Estás seguro de que deseas eliminar el componente <strong>{componentToDelete?.name}</strong>? 
          Esta acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleDelete} isLoading={saving}>
            Eliminar
          </Button>
        </div>
      </Modal>
    </div>
  );
}