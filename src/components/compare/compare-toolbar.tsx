"use client";

import { useCompare } from "@/components/compare/compare-context";
import { Button } from "@/components/ui/button";
import { Scale, X, ArrowRight } from "lucide-react";
import Link from "next/link";

export function CompareToolbar() {
  const { isCompareMode, setCompareMode, products, clearAll } = useCompare();

  if (!isCompareMode) {
    return (
      <Button 
        variant="outline" 
        size="sm" 
        onClick={() => setCompareMode(true)}
        leftIcon={<Scale className="h-4 w-4" />}
        className="bg-blue-50/50 border-blue-100 text-blue-600 hover:bg-blue-600 hover:text-white transition-all duration-300"
      >
        MODO COMPARAR
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-4 animate-in slide-in-from-top-2 duration-300">
      <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-full text-xs font-bold shadow-lg shadow-blue-500/20">
        <Scale className="h-3.5 w-3.5" />
        <span>SELECCIONANDO ({products.length}/4)</span>
      </div>

      <div className="h-6 w-px bg-gray-200" />

      <div className="flex items-center gap-2">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => {
            setCompareMode(false);
            clearAll();
          }}
          className="text-gray-400 hover:text-red-600"
        >
          CANCELAR
        </Button>
        
        {products.length >= 2 && (
          <Link href="/compare">
            <Button 
              size="sm" 
              className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/20"
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              COMPARAR AHORA
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
