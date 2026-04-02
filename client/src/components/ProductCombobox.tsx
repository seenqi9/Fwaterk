import { useState } from "react";
import { Check, ChevronsUpDown, PenLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Product } from "@shared/schema";

interface ProductComboboxProps {
  products: Product[] | undefined;
  selectedProductId: number | null;
  onSelect: (value: string) => void;
  "data-testid"?: string;
}

export function ProductCombobox({
  products,
  selectedProductId,
  onSelect,
  "data-testid": testId,
}: ProductComboboxProps) {
  const [open, setOpen] = useState(false);

  const selectedProduct = products?.find((p) => p.id === selectedProductId);

  const handleSelect = (value: string) => {
    onSelect(value);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal h-9 px-3"
          data-testid={testId}
        >
          <span className="truncate text-sm">
            {selectedProduct
              ? selectedProduct.name
              : <span className="text-muted-foreground">اختر منتجاً أو ابحث...</span>}
          </span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50 mr-2" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 w-72" align="start" side="bottom">
        <Command dir="rtl">
          <CommandInput placeholder="ابحث عن منتج..." className="h-9" />
          <CommandList>
            <CommandEmpty>لا توجد منتجات مطابقة</CommandEmpty>
            <CommandGroup heading="إدخال">
              <CommandItem
                value="manual-custom-entry"
                onSelect={() => handleSelect("custom")}
              >
                <PenLine className="ml-2 h-4 w-4 text-muted-foreground" />
                إدخال يدوي
              </CommandItem>
            </CommandGroup>
            {products && products.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading="المنتجات والخدمات">
                  {products.map((product) => (
                    <CommandItem
                      key={product.id}
                      value={`${product.name} ${product.id}`}
                      onSelect={() => handleSelect(product.id.toString())}
                    >
                      <Check
                        className={cn(
                          "ml-2 h-4 w-4",
                          selectedProductId === product.id
                            ? "opacity-100"
                            : "opacity-0"
                        )}
                      />
                      <span className="flex-1">{product.name}</span>
                      <span className="text-muted-foreground text-xs mr-2">
                        {product.price} ر.س
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
