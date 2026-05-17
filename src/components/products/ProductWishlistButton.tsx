"use client";

import { Heart } from "lucide-react";
import Button from "@/components/ui/Button";
import { useWishlistStore } from "@/store/wishlist";
import toast from "react-hot-toast";

export default function ProductWishlistButton({ productId }: { productId: string }) {
  const { has, toggle } = useWishlistStore();
  const wished = has(productId);

  return (
    <Button
      type="button"
      variant="secondary"
      size="lg"
      onClick={() => {
        toggle(productId);
        toast.success(wished ? "Removed from wishlist" : "Saved to wishlist");
      }}
      className="flex-1 sm:flex-none"
    >
      <Heart className={`h-5 w-5 ${wished ? "fill-rose-500 text-rose-500" : ""}`} />
      {wished ? "Wishlisted" : "Wishlist"}
    </Button>
  );
}
