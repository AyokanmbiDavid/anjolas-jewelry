
import { supabase } from "./supabaseClient";

const mapReply = (reply) => ({
  id: reply.id,
  reviewId: reply.review_id,
  adminId: reply.admin_id,
  reply: reply.reply,
  createdAt: reply.created_at,
});

const mapReview = (review, replies = []) => {
  const adminReplies = [...replies]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  return {
    id: review.id,
    productId: review.product_id,
    userId: review.user_id,
    rating: Number(review.rating),
    comment: review.comment,
    createdAt: review.created_at,
    adminReplies,
    adminReply: adminReplies.at(-1)?.reply || review.admin_reply || "",
    adminRepliedAt: adminReplies.at(-1)?.createdAt || review.admin_replied_at || null,
    adminRepliedBy: adminReplies.at(-1)?.adminId || review.admin_replied_by || null,
    customerName: "Verified customer",
  };
};

const validateReview = (rating, comment) => {
  const numericRating = Number(rating);
  const cleanComment = String(comment || "").trim();

  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    throw new Error("Please select a rating from 1 to 5 stars.");
  }

  if (cleanComment.length < 3 || cleanComment.length > 1000) {
    throw new Error("Your comment must be between 3 and 1000 characters.");
  }

  return { rating: numericRating, comment: cleanComment };
};

const validateReply = (reply) => {
  const cleanReply = String(reply || "").trim();

  if (cleanReply.length < 2 || cleanReply.length > 1000) {
    throw new Error("Your reply must be between 2 and 1000 characters.");
  }

  return cleanReply;
};

async function getRepliesForReviews(reviewIds) {
  if (!reviewIds.length) return [];

  const { data, error } = await supabase
    .from("product_review_replies")
    .select("*")
    .in("review_id", reviewIds)
    .order("created_at", { ascending: true });

  if (error) throw error;

  return (data || []).map(mapReply);
}

async function attachReplies(reviews) {
  if (!reviews.length) return [];

  const replies = await getRepliesForReviews(reviews.map((item) => item.id));

  return reviews.map((review) =>
    mapReview(
      review,
      replies.filter((reply) => reply.reviewId === review.id)
    )
  );
}

async function getCustomerNames(reviews) {
  const userIds = [...new Set(reviews.map((item) => item.user_id).filter(Boolean))];

  if (!userIds.length) return [];

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, first_name, last_name")
    .in("id", userIds);

  if (error) {
    console.error("Could not load review customer profiles:", error);
    return [];
  }

  return data || [];
}

// PRODUCT REVIEWS

export async function getProductReviews(productId) {
  if (!productId) return [];

  const { data, error } = await supabase
    .from("product_reviews")
    .select("*")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  const reviews = data || [];
  const [mappedReviews, profiles] = await Promise.all([
    attachReplies(reviews),
    getCustomerNames(reviews),
  ]);

  return mappedReviews.map((review) => {
    const profile = profiles.find((item) => item.id === review.userId);
    const name = profile?.full_name ||
      [profile?.first_name, profile?.last_name].filter(Boolean).join(" ");

    return { ...review, customerName: name || "Verified customer" };
  });
}

export async function getProductReviewSummary(productId) {
  if (!productId) return { average: null, count: 0 };

  const { data, error } = await supabase
    .from("product_reviews")
    .select("rating")
    .eq("product_id", productId);

  if (error) throw error;

  const reviews = data || [];
  if (!reviews.length) return { average: null, count: 0 };

  const total = reviews.reduce((sum, item) => sum + Number(item.rating), 0);

  return {
    average: Number((total / reviews.length).toFixed(1)),
    count: reviews.length,
  };
}

// CUSTOMER ELIGIBILITY

export async function getCustomerReviewState(productId, userId) {
  if (!productId || !userId) {
    return { eligible: false, reviewed: false, review: null };
  }

  const { data: orders, error: orderError } = await supabase
    .from("orders")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "received");

  if (orderError) throw orderError;

  const orderIds = (orders || []).map((order) => order.id);
  let eligible = false;

  if (orderIds.length) {
    const { data: items, error: itemError } = await supabase
      .from("order_items")
      .select("product_id")
      .in("order_id", orderIds)
      .eq("product_id", productId);

    if (itemError) throw itemError;
    eligible = Boolean(items?.length);
  }

  const { data: review, error: reviewError } = await supabase
    .from("product_reviews")
    .select("*")
    .eq("product_id", productId)
    .eq("user_id", userId)
    .maybeSingle();

  if (reviewError) throw reviewError;

  const mapped = review ? (await attachReplies([review]))[0] : null;

  return {
    eligible,
    reviewed: Boolean(review),
    review: mapped,
  };
}

// CREATE REVIEW

export async function submitProductReview({ productId, userId, rating, comment }) {
  if (!productId || !userId) {
    throw new Error("You must be signed in to submit a review.");
  }

  const validated = validateReview(rating, comment);
  const state = await getCustomerReviewState(productId, userId);

  if (!state.eligible) {
    throw new Error("You can only review products from received orders.");
  }

  if (state.reviewed) {
    throw new Error("You have already reviewed this product. Edit your existing review instead.");
  }

  const { data, error } = await supabase
    .from("product_reviews")
    .insert({
      product_id: productId,
      user_id: userId,
      rating: validated.rating,
      comment: validated.comment,
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("You have already reviewed this product.");
    }
    throw error;
  }

  return mapReview(data);
}

// EDIT REVIEW

export async function updateProductReview({ reviewId, userId, rating, comment }) {
  if (!reviewId || !userId) {
    throw new Error("You must be signed in to edit a review.");
  }

  const validated = validateReview(rating, comment);

  const { data, error } = await supabase
    .from("product_reviews")
    .update({
      rating: validated.rating,
      comment: validated.comment,
    })
    .eq("id", reviewId)
    .eq("user_id", userId)
    .select()
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Review not found or you do not have permission to edit it.");

  return (await attachReplies([data]))[0];
}

// ADD AN ADMIN REPLY. DOES NOT OVERWRITE PREVIOUS REPLIES.

export async function saveAdminReviewReply({ reviewId, reply }) {
  if (!reviewId) throw new Error("Review ID is missing.");

  const cleanReply = validateReply(reply);

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error("You must be signed in to reply.");

  const { data, error } = await supabase
    .from("product_review_replies")
    .insert({
      review_id: reviewId,
      admin_id: user.id,
      reply: cleanReply,
    })
    .select()
    .single();

  if (error) throw error;

  return mapReply(data);
}

// DELETE REVIEW

export async function deleteProductReview(reviewId) {
  if (!reviewId) throw new Error("Review ID is missing.");

  const { data, error } = await supabase
    .from("product_reviews")
    .delete()
    .eq("id", reviewId)
    .select("id");

  if (error) throw error;
  if (!data?.length) throw new Error("Review could not be deleted.");

  return true;
}

// CUSTOMER REVIEW DASHBOARD

export async function getMyReviewDashboard(userId) {
  if (!userId) return [];

  const { data: orders, error: orderError } = await supabase
    .from("orders")
    .select("id, created_at")
    .eq("user_id", userId)
    .eq("status", "received")
    .order("created_at", { ascending: false });

  if (orderError) throw orderError;
  if (!orders?.length) return [];

  const { data: items, error: itemError } = await supabase
    .from("order_items")
    .select("product_id, product_name, product_image, order_id")
    .in("order_id", orders.map((item) => item.id));

  if (itemError) throw itemError;

  const productIds = [
    ...new Set((items || []).map((item) => item.product_id).filter(Boolean)),
  ];

  if (!productIds.length) return [];

  const [productsResult, reviewsResult] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, slug, image, images, price")
      .in("id", productIds),

    supabase
      .from("product_reviews")
      .select("*")
      .eq("user_id", userId)
      .in("product_id", productIds),
  ]);

  if (productsResult.error) throw productsResult.error;
  if (reviewsResult.error) throw reviewsResult.error;

  const products = productsResult.data || [];
  const reviews = await attachReplies(reviewsResult.data || []);

  return productIds.map((productId) => {
    const product = products.find((item) => item.id === productId);
    const orderItem = items.find((item) => item.product_id === productId);
    const review = reviews.find((item) => item.productId === productId);

    return {
      productId,
      product: product
        ? {
            ...product,
            image: product.image || product.images?.[0] || orderItem?.product_image || "",
          }
        : {
            id: productId,
            name: orderItem?.product_name || "Purchased product",
            image: orderItem?.product_image || "",
          },
      reviewed: Boolean(review),
      review: review || null,
    };
  });
}

// ADMIN REVIEW DASHBOARD

export async function getAllAdminReviews() {
  const { data, error } = await supabase
    .from("product_reviews")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  const reviews = data || [];
  if (!reviews.length) return [];

  const [mappedReviews, productsResult, profiles] = await Promise.all([
    attachReplies(reviews),
    supabase
      .from("products")
      .select("id, name, image")
      .in("id", [...new Set(reviews.map((item) => item.product_id))]),
    getCustomerNames(reviews),
  ]);

  if (productsResult.error) throw productsResult.error;

  return mappedReviews.map((review) => {
    const product = (productsResult.data || []).find(
      (item) => item.id === review.productId
    );
    const profile = profiles.find((item) => item.id === review.userId);
    const name = profile?.full_name ||
      [profile?.first_name, profile?.last_name].filter(Boolean).join(" ");

    return {
      ...review,
      customerName: name || "Verified customer",
      productName: product?.name || "Product unavailable",
      productImage: product?.image || "",
    };
  });
}
