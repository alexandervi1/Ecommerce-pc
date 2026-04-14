"use client";

import { useCompare } from "@/components/compare/compare-context";
import { Button } from "@/components/ui";
import { Scale, Check } from "lucide-react";

interface ProductActionsProps {
  product: {
    id: string;
    name: string;
    price: number;
    image: string | null;
    category?: { name: string } | null;
    stock: number;
  };
}

export function ProductActions({ product }: ProductActionsProps) {
  const { addProduct, removeProduct, isInCompare, canAdd } = useCompare();
  const inCompare = isInCompare(product.id);

  const handleCompareClick = () => {
    if (inCompare) {
      removeProduct(product.id);
    } else if (canAdd) {
      addProduct({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category?.name || null,
      });
    }
  };

  return (
    <Button
      variant={inCompare ? "outline" : "secondary"}
      size="md"
      fullWidth
      onClick={handleCompareClick}
      disabled={!inCompare && !canAdd}
      className={inCompare ? "bg-blue-50 text-blue-600 border-blue-200" : ""}
    >
      {inCompare ? (
        <>
          <Check className="h-5 w-5 mr-2" />
          En comparación ({canAdd ? "3" : "4"} restantes)
        </>
      ) : (
        <>
          <Scale className="h-5 w-5 mr-2" />
          {canAdd ? "Comparar" : "Límite alcanzado"}
        </>
      )}
    </Button>
  );
}