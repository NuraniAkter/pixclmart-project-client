"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeading } from "@/components/dashboard/ui";
import { ProductForm } from "@/components/dashboard/product-form";

export default function EditSellerProductPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  return (
    <div>
      <PageHeading
        title="Edit Product"
        subtitle="Update your listing details, pricing, media or digital file. Edited products are re-submitted for admin approval."
        action={
          <Link href="/dashboard/seller/products" className="btn-outline h-10">
            <ArrowLeft className="size-4" /> Back to My Products
          </Link>
        }
      />
      {id ? <ProductForm productId={id} /> : null}
    </div>
  );
}
