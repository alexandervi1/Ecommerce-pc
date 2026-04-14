"use client";

import { useState, useEffect, useCallback } from "react";
import { StarRating, StarRatingDisplay } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { Loader2, Trash2 } from "lucide-react";

interface Review {
  id: string;
  rating: number;
  title: string | null;
  content: string | null;
  isVerified: boolean;
  createdAt: string;
  userName: string;
}

interface ReviewsSectionProps {
  productId: string;
}

export default function ReviewsSection({ productId }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const fetchReviews = useCallback(async () => {
    try {
      const res = await fetch(`/api/reviews?productId=${productId}`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
        if (data.length > 0) {
          const avg = data.reduce((sum: number, r: Review) => sum + r.rating, 0) / data.length;
          setAverageRating(avg);
          setTotalReviews(data.length);
        }
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, title, content }),
      });

      if (res.ok) {
        setTitle("");
        setContent("");
        setRating(5);
        fetchReviews();
      } else {
        const data = await res.json();
        setError(data.error || "Error al enviar review");
      }
    } catch {
      setError("Error al enviar review");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!confirm("¿Eliminar esta reseña?")) return;

    try {
      const res = await fetch(`/api/reviews?reviewId=${reviewId}`, { method: "DELETE" });
      if (res.ok) {
        fetchReviews();
      }
    } catch (error) {
      console.error("Error deleting review:", error);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" />
      </div>
    );
  }

  return (
    <div className="mt-8">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Reseñas ({totalReviews})</h2>

      {totalReviews > 0 && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <StarRatingDisplay rating={averageRating} count={totalReviews} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border rounded-lg p-6 mb-8">
        <h3 className="font-semibold text-gray-900 mb-4">Escribir una reseña</h3>
        
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Calificación</label>
          <StarRating rating={rating} interactive onChange={setRating} size="lg" />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Título (opcional)</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="Resumen de tu experiencia"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Tu reseña</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="Comparte tu experiencia con este producto..."
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
        >
          {submitting ? "Enviando..." : "Enviar Reseña"}
        </button>
      </form>

      <div className="space-y-6">
        {reviews.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Aún no hay reseñas. ¡Sé el primero en opinar!</p>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="border-b pb-6">
              <div className="flex items-start justify-between">
                <div>
                  <StarRating rating={review.rating} size="sm" />
                  {review.title && (
                    <h4 className="font-medium text-gray-900 mt-2">{review.title}</h4>
                  )}
                  <p className="text-sm text-gray-500 mt-1">{review.userName} • {formatDateTime(new Date(review.createdAt))}</p>
                </div>
                <button
                  onClick={() => handleDelete(review.id)}
                  className="text-gray-400 hover:text-red-500 transition"
                  title="Eliminar"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {review.content && (
                <p className="text-gray-600 mt-3">{review.content}</p>
              )}
              {review.isVerified && (
                <span className="inline-block bg-green-100 text-green-700 text-xs px-2 py-1 rounded mt-2">
                  Compra verificada
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}