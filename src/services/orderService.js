
import { supabase } from "./supabaseClient";

const mapOrderItem = (item) => {
  const price = Number(item.unit_price ?? item.price ?? 0);
  const quantity = Number(item.quantity ?? 1);

  return {
    id: item.id,
    productId: item.product_id,
    product_id: item.product_id,
    name: item.product_name || "Unnamed product",
    title: item.product_name || "Unnamed product",
    productName: item.product_name || "Unnamed product",
    image: item.product_image || "",
    productImage: item.product_image || "",
    category: item.product_category || "",
    slug: item.product_slug || "",
    compareAtPrice: Number(item.compare_at_price || 0),
    price,
    unitPrice: price,
    quantity,
    lineTotal: Number(item.line_total ?? price * quantity),
    product_name: item.product_name,
    product_image: item.product_image,
    unit_price: price,
    line_total: Number(item.line_total ?? price * quantity),
  };
};

const mapOrder = (order, items = []) => {
  const shipping = order.shipping_address || {};
  const address = typeof shipping === "string"
    ? { address: shipping }
    : shipping;

  const mappedItems = items.map(mapOrderItem);

  return {
    id: order.id,
    reference: order.reference || order.order_number || "",
    orderNumber: order.order_number || order.reference || "",
    userId: order.user_id,
    user_id: order.user_id,

    status: order.status || "pending",
    date: order.created_at,
    createdAt: order.created_at,
    updatedAt: order.updated_at,

    customer: {
      name: order.customer_name || "",
      email: order.customer_email || "",
      phone: order.phone || "",
    },

    customerName: order.customer_name || "",
    customerEmail: order.customer_email || "",
    customerPhone: order.phone || "",

    shippingAddress: address,
    shipping_address: address,
    deliveryAddress: address.address || address.address_line1 || "",
    deliveryCity: address.city || "",
    deliveryState: address.state || "",
    deliveryNote: address.note || order.notes || "",

    subtotal: Number(order.subtotal || 0),
    deliveryFee: Number(order.delivery_fee || 0),
    total: Number(order.total || 0),
    savings: Number(order.savings || 0),

    paymentMethod: order.payment_method || "WhatsApp",
    paymentStatus: order.payment_status || "pending",

    notes: order.notes || "",

    items: mappedItems,
    order_items: mappedItems,
    itemCount: mappedItems.reduce((sum, item) => sum + item.quantity, 0),
  };
};

async function attachOrderItems(orders) {
  if (!orders?.length) return [];

  const orderIds = orders.map((order) => order.id);

  const { data: items, error } = await supabase
    .from("order_items")
    .select("*")
    .in("order_id", orderIds);

  if (error) throw error;

  return orders.map((order) => {
    const orderItems = (items || []).filter(
      (item) => item.order_id === order.id
    );

    return mapOrder(order, orderItems);
  });
}

export async function getOrders() {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return attachOrderItems(data || []);
}

export async function getCustomerOrders(userId) {
  if (!userId) return [];

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return attachOrderItems(data || []);
}

export async function getCustomerOrder(reference, userId) {
  if (!reference || !userId) return null;

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .or(`reference.eq.${reference},order_number.eq.${reference}`)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const [order] = await attachOrderItems([data]);

  return order;
}

export async function createOrderFromCart(details) {
  if (!details) throw new Error("Order details are required.");

  const reference =
    details.reference ||
    `AJ-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const { data, error } = await supabase.rpc(
    "create_order_from_cart",
    {
      p_reference: reference,
      p_customer_name: details.customerName || details.name || "",
      p_customer_email: details.customerEmail || details.email || "",
      p_customer_phone: details.customerPhone || details.phone || "",
      p_delivery_address: details.deliveryAddress || details.address || "",
      p_delivery_city: details.deliveryCity || details.city || "",
      p_delivery_state: details.deliveryState || details.state || "",
      p_delivery_note: details.deliveryNote || details.note || null,
    }
  );

  if (error) throw error;

  if (!data?.success || !data?.order_id) {
    throw new Error("The order could not be created. Please try again.");
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", data.order_id)
    .single();

  if (orderError) throw orderError;

  const [completeOrder] = await attachOrderItems([order]);

  return {
    ...completeOrder,
    reference: data.reference || completeOrder.reference,
    subtotal: Number(data.subtotal ?? completeOrder.subtotal),
    deliveryFee: Number(data.delivery_fee ?? completeOrder.deliveryFee),
    total: Number(data.total ?? completeOrder.total),
  };
}

export async function updateOrderStatus(reference, status) {
  if (!reference || !status) {
    throw new Error("Order reference and status are required.");
  }

  const { data, error } = await supabase
    .from("orders")
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("reference", reference)
    .select("*")
    .single();

  if (error) throw error;

  return mapOrder(data, []);
}

export async function deleteOrder(reference) {
  if (!reference) throw new Error("Order reference is required.");

  const { data: order, error: findError } = await supabase
    .from("orders")
    .select("id")
    .eq("reference", reference)
    .single();

  if (findError) throw findError;

  const { error: itemsError } = await supabase
    .from("order_items")
    .delete()
    .eq("order_id", order.id);

  if (itemsError) throw itemsError;

  const { error: orderError } = await supabase
    .from("orders")
    .delete()
    .eq("id", order.id);

  if (orderError) throw orderError;

  return true;
}
