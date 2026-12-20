import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeading } from "@/components/dashboard/ui";
import { ProductForm } from "@/components/dashboard/product-form";

export default function AddSellerProductPage() {
  return (
    <div>
      <PageHeading
        title="Add Product"
        subtitle="Publish a new digital product. It will be sent to our admin team for review before going live."
        action={
          <Link href="/dashboard/seller/products" className="btn-outline h-10">
            <ArrowLeft className="size-4" /> Back to My Products
          </Link>
        }
      />
      <ProductForm />
    </div>
  );
}
