"use client";

import { useParams } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { PageHead } from "@/components/admin/ui";
import { adminCopy } from "@/lib/i18n";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <div>
      <PageHead title={adminCopy.ar.products} />
      <ProductForm productId={id} />
    </div>
  );
}
