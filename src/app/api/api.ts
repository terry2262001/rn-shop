import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../providers/auth-providers";
import { useQueryClient } from "@tanstack/react-query";
import { generateOrderSlug } from "../../utils/utils";

export const getProductsAndCategories =  () => {
    return useQuery({
        queryKey: ['products', 'categories'],
        queryFn: async () => {
            const [products, categories] = await Promise.all([
                supabase.from('product').select('*'),
                supabase.from('category').select('*')
            ]);
            if (products.error || categories.error) {
                throw new Error('Error fetching data');
            }
            return { products: products.data, categories: categories.data };
        }
    });
};

export const getProductBySlug = (slug: string) => {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("product")
        .select("*")
        .eq("slug", slug)
        .single();
      if (error || !data) {
        throw new Error("Error fetching product");
      }
      return data;
    },
  });
};


export const getCategoriesAndProducts = (categorySlug: string) => {
  return useQuery({
    queryKey: ["products", categorySlug],
    queryFn: async () => {
      const { data: category, error: categoryError } = await supabase
        .from("category")
        .select("*")
        .eq("slug", categorySlug)
        .single();
      if (categoryError || !category) {
        throw new Error("Category not found" + categoryError.message);
      }
      const { data: products, error: productsError } = await supabase
        .from("product")
        .select("*")
        .eq("category", category.id);
      if (productsError) {
        throw new Error("Error fetching products" + productsError.message);
      }
      return { category, products };
    },
  });
};

export const getMyOrders = () => {
  const { user : {id} } = useAuth();
  return useQuery({
    queryKey: ["orders", id],
    queryFn: async () => {
      const { data, error } = await supabase
      .from("order")
      .select('*')
      .order('created_at', { ascending: false })
      .eq('user', id);
      if (error) {
        throw new Error("Error fetching orders" + error.message);
      }
      return data;
    }
  });
}

export const createOrder = () => {
  const {
    user: { id },
  } = useAuth();

  const slug = generateOrderSlug();

  const queryClient = useQueryClient();

  return useMutation({
    async mutationFn({ totalPrice }: { totalPrice: number }) {
      const { data, error } = await supabase
        .from('order')
        .insert({
          totalPrice,
          slug,
          user: id,
          status: 'Pending',
        })
        .select('*')
        .single();

      if (error)
        throw new Error(
          'An error occurred while creating order: ' + error.message
        );

      return data;
    },

    async onSuccess() {
      await queryClient.invalidateQueries({ queryKey: ['order'] });
    },
  });
};

export const createOrderItem = () => {
  return useMutation({
    async mutationFn(
      insertData: {
        orderId: number;
        productId: number;
        quantity: number;
      }[]
    ) {
      const { data, error } = await supabase
        .from("order_item")
        .insert(
          insertData.map(({ orderId, productId, quantity }) => ({
            order: orderId,
            product: productId,
            quantity,
          }))
        )
        .select("*")

      const productQuantities = insertData.reduce(
        (acc, { productId, quantity }) => {
          if (!acc[productId]) {
            acc[productId] = 0;
          }
          acc[productId] += quantity;
          return acc;
        },
        {} as Record<number, number>
      );

      await Promise.all(
        Object.entries(productQuantities).map(([productId, totalQuantity]) =>
          supabase.rpc("decrement_product_quanitity", {
            product_id: Number(productId),
            quantity: totalQuantity,
          })
        )
      );

      if (error) {
        throw new Error("Error creating order items" + error.message);
      }

      return data;
    },
  });
};

export const getMyOrder = (slug: string) => {
  const {
    user: { id },
  } = useAuth();

  return useQuery({
    queryKey: ["orders", slug],
    queryFn: async () => {
      const { data: order, error: orderError } = await supabase
        .from("order")
        .select("*, order_items:order_item(*, products:product(*))")
        .eq("slug", slug)
        .eq("user", id)
        .single();

      if (orderError || !order) {
        throw new Error("Order not found" + orderError.message);
      }

      return order;
    },
  });
};