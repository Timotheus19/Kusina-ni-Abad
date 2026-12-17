let customerType = 0; // 0 = unset, 1 = Dine-In, 2 = Takeout
let subtotal = 0;

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = value;
  }
}

function showSection(sectionId) {
  const sections = document.querySelectorAll(".page-section");
  const navButtons = document.querySelectorAll(".nav-btn");

  sections.forEach((section) => {
    section.classList.toggle("active", section.id === sectionId);
  });

  navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.target === sectionId);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function getOrderTypeLabel(type) {
  if (type === 1) return "Dine-In";
  if (type === 2) return "Takeout";
  return "Not selected";
}

function setOrderType(type) {
  customerType = type;
  setText("order-type-display", getOrderTypeLabel(customerType));
  setText("menu-message", "");
}

function syncSelectedCard() {
  const foodSelect = document.getElementById("food-select");
  const selectedPrice = foodSelect ? foodSelect.value : "0";

  document.querySelectorAll(".menu-card").forEach((card) => {
    card.classList.toggle(
      "selected",
      card.dataset.price === selectedPrice && selectedPrice !== "0"
    );
  });
}

function computeDiscount(currentSubtotal) {
  if (currentSubtotal >= 1000) {
    return currentSubtotal * 0.10;
  }
  return 0;
}

function computeTax(amountAfterDiscount) {
  return amountAfterDiscount * 0.12;
}

function computeTotals(currentSubtotal) {
  const discount = computeDiscount(currentSubtotal);
  const discountedAmount = currentSubtotal - discount;
  const tax = computeTax(discountedAmount);
  const finalTotal = discountedAmount + tax;

  return { discount, tax, finalTotal };
}

function addItem() {
  if (customerType === 0) {
    setText("menu-message", "Please choose Dine-In or Takeout first.");
    return;
  }

  const foodSelect = document.getElementById("food-select");
  const qtyInput = document.getElementById("qty-input");

  if (!foodSelect || !qtyInput) {
    setText("menu-message", "Menu item or quantity input is missing.");
    return;
  }

  const foodPrice = Number(foodSelect.value);
  const quantity = Number(qtyInput.value);

  if (!Number.isInteger(foodPrice) || foodPrice <= 0) {
    setText("menu-message", "Please select a valid menu item.");
    return;
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    setText("menu-message", "Quantity must be a whole number greater than 0.");
    return;
  }

  subtotal += foodPrice * quantity;
  qtyInput.value = "1";
  setText("menu-message", "Item added to order.");
  updateSummaryDisplay();
}

function updateSummaryDisplay() {
  const { discount, tax, finalTotal } = computeTotals(subtotal);

  setText("subtotal-display", subtotal.toFixed(2));
  setText("discount-display", discount.toFixed(2));
  setText("tax-display", tax.toFixed(2));
  setText("total-display", finalTotal.toFixed(2));
}

function checkoutOrder() {
  if (customerType === 0 || subtotal <= 0) {
    setText("checkout-message", "Select an order type and add at least one item before checking out.");
    return;
  }

  const cashInput = document.getElementById("cash-input");
  const cashPaid = cashInput ? Number(cashInput.value) : NaN;
  const { discount, tax, finalTotal } = computeTotals(subtotal);

  if (Number.isNaN(cashPaid) || cashPaid < finalTotal) {
    setText("checkout-message", `Insufficient cash. Final total is ${finalTotal.toFixed(2)}.`);
    return;
  }

  const change = cashPaid - finalTotal;
  const orderLabel = getOrderTypeLabel(customerType);

  setText("receipt-output", [
    "=== KUSINA NI ABAD RECEIPT ===",
    `Order Type : ${orderLabel}`,
    `Subtotal   : ${subtotal.toFixed(2)}`,
    `Discount   : ${discount.toFixed(2)}`,
    `Tax (12%)  : ${tax.toFixed(2)}`,
    `Final Total: ${finalTotal.toFixed(2)}`,
    `Cash Paid  : ${cashPaid.toFixed(2)}`,
    `Change     : ${change.toFixed(2)}`,
    "=============================="
  ].join("\n"));

  setText("checkout-message", "Order completed. System reset for the next customer.");

  customerType = 0;
  subtotal = 0;
  if (cashInput) cashInput.value = "";
  const foodSelect = document.getElementById("food-select");
  if (foodSelect) foodSelect.value = "0";
  syncSelectedCard();
  setText("order-type-display", "Not selected");
  updateSummaryDisplay();
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-target]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      showSection(trigger.dataset.target);
    });
  });

  const foodSelect = document.getElementById("food-select");
  if (foodSelect) {
    foodSelect.addEventListener("change", syncSelectedCard);
  }

  document.querySelectorAll(".menu-card").forEach((card) => {
    card.addEventListener("click", () => {
      if (foodSelect && card.dataset.price) {
        foodSelect.value = card.dataset.price;
        syncSelectedCard();
        setText("menu-message", "");
      }
    });
  });

  const dineInBtn = document.getElementById("btn-dine-in");
  const takeoutBtn = document.getElementById("btn-takeout");
  const addItemBtn = document.getElementById("btn-add-item");
  const refreshBtn = document.getElementById("btn-refresh-summary");
  const checkoutBtn = document.getElementById("btn-checkout");

  if (dineInBtn) dineInBtn.addEventListener("click", () => setOrderType(1));
  if (takeoutBtn) takeoutBtn.addEventListener("click", () => setOrderType(2));
  if (addItemBtn) addItemBtn.addEventListener("click", addItem);
  if (refreshBtn) refreshBtn.addEventListener("click", updateSummaryDisplay);
  if (checkoutBtn) checkoutBtn.addEventListener("click", checkoutOrder);

  updateSummaryDisplay();
});
