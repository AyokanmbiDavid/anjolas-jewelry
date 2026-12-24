
import { supabase } from "./supabaseClient";

const mapOrder = (order) => {
  const shipping = order.shipping_address || {};
  const address = typeof shipping === "string" ? { address: shipping } : shipping;

  return {
    id: order.id,
    reference: order.reference || order.order_number,
    status: order.status,
    date: order.created_at,
    total: Number(order.total || 0),
    subtotal: Number(order.subtotal || 0),
    savings: Number(order.savings || 0),
    deliveryFee: Number(order.delivery_fee || 0),
    customer: {
      name: order.customer_name,
      email: order.customer_email,
      phone: order.phone,
    },
    customerName: order.customer_name,
    customerEmail: order.customer_email,
    customerPhone: order.phone,
    deliveryAddress: address.address || address.address_line1 || address.delivery_address || "",
    deliveryCity: address.city || "",
    deliveryState: address.state || "",
    deliveryNote: order.notes || "",
    userId: order.user_id,
    items: (order.order_items || []).map((item) => ({
      id: item.id,
      productId: item.product_id,
      name: item.name,
      title: item.name,
      slug: item.slug,
      image: item.image,
      price: Number(item.price || 0),
      compareAtPrice: item.compare_at_price == null ? null : Number(item.compare_at_price),
      quantity: Number(item.quantity || 1),
    })),
  };
};

export async function getOrders() {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data || []).map(mapOrder);
}

export async function getCustomerOrders(userId) {
  if (!userId) return [];

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data || []).map(mapOrder);
}

export async function createOrderFromCart(details) {
  const { data, error } = await supabase.rpc("create_order_from_cart", {
    p_reference: details.reference,
    p_customer_name: details.fullName,
    p_customer_email: details.email || null,
    p_customer_phone: details.phone,
    p_delivery_address: details.address,
    p_delivery_city: details.city,
    p_delivery_state: details.state,
    p_delivery_note: details.deliveryNote || null,
  });

  if (error) throw error;
  if (!data?.order) throw new Error("The order could not be created.");

  return mapOrder({
    ...data.order,
    order_items: data.items || [],
  });
}


export async function updateOrderStatus(reference, status) {
  const allowedStatuses = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];

  const normalizedStatus = String(status || "").toLowerCase().trim();

  if (!allowedStatuses.includes(normalizedStatus)) {
    throw new Error(`Invalid order status: ${status}`);
  }

  const { data, error } = await supabase
    .from("orders")
    .update({
      status: normalizedStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("reference", reference)
    .select()
    .single();

  if (error) throw error;

  return data;
}


export async function deleteOrder(reference) {
  const { error } = await supabase
    .from("orders")
    .delete()
    .eq("reference", reference);

  if (error) throw error;
  return true;
}
