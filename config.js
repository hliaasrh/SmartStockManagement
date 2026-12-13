/**
 * SmartStock - js/config.js
 * Constants and sample data: icon paths, colour/icon choices, all user-facing messages, first-run sample categories and products.
 */

// SVG icon paths (24x24 viewBox, drawn with strokes)
const P = {
  dash: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5Z"/><path d="M20 17v4H6.5A2.5 2.5 0 0 1 4 18.5"/>',
  paper: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  ruler: '<path d="m3 17 14-14 4 4L7 21Z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
  warn: '<path d="M12 3 2 20h20Z"/><path d="M12 10v4M12 17h.01"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z"/><circle cx="12" cy="12" r="3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>'
};
// Build an inline <svg> icon from the P table
const ic = (n) => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || P.box) + "</svg>";
// Icon choices offered when adding or editing a category
const ICN = { pen: "Pen", book: "Book", paper: "Paper", folder: "Folder", ruler: "Ruler", scissors: "Scissors", box: "Box" };
// Colour choices for categories
const COLORS = ["#2f7d4f", "#c19a6b", "#3f8f8b", "#c8744f", "#8a5a7a", "#7a8f3b", "#6b7fa8"];
// All user-facing messages (errors, confirmations, success)
const M = { noId: "Please enter your Staff ID.", noPw: "Please enter your password.", wrong: "Staff ID or password is incorrect.", invalid: "Invalid login credentials. Please try again.", p8: "Password must contain at least 8 characters.", pU: "Password must include at least one uppercase letter.", pL: "Password must include at least one lowercase letter.", pN: "Password must include at least one number.", pS: "Password must include at least one special character.", noName: "Product name cannot be empty.", idDup: "Product ID already exists.", negStock: "Stock quantity cannot be negative.", noCat: "Please select a product category.", nf: "Product not found.", insuff: "Insufficient stock.", badQty: "Please enter a valid quantity.", gt0: "Stock quantity must be greater than zero.", updFail: "Unable to update stock. Please try again.", exists: "Staff ID already exists.", mismatch: "Passwords do not match.", req: "Please fill in all required fields.", created: "Account successfully created.", added: "Product added successfully!", updated: "Product updated successfully!", delQ: "Are you sure you want to delete this product?", sIn: "Stock added successfully!", sOut: "Stock removed successfully!", outQ: "Are you sure you want to log out?" };
// Sample categories (first run only)
const SC = [{ id: "writing", name: "Writing Tools", color: "#2f7d4f", icon: "pen", min: 60, cur: 0 }, { id: "books", name: "Books & Notebooks", color: "#c19a6b", icon: "book", min: 40, cur: 0 }, { id: "paper", name: "Paper", color: "#3f8f8b", icon: "paper", min: 80, cur: 0 }, { id: "files", name: "Files & Folders", color: "#c8744f", icon: "folder", min: 50, cur: 0 }, { id: "office", name: "Office Supplies", color: "#8a5a7a", icon: "scissors", min: 40, cur: 0 }];
// Sample products: id, name, category, price, quantity, minimum
const SP = [["P001", "Ballpoint Pen (Blue)", "writing", 0.5, 120, 50], ["P002", "Gel Pen Set (3)", "writing", 3.2, 14, 20], ["P003", "Spiral Notebook A5", "books", 2.4, 60, 25], ["P004", "Hardcover Diary", "books", 6.5, 8, 10], ["P005", "A4 Copy Paper (500)", "paper", 5.9, 40, 20], ["P006", "Sticky Notes", "paper", 1.8, 90, 30], ["P007", "Plastic File Folder", "files", 0.9, 35, 20], ["P008", "Stapler", "office", 4.5, 0, 5]].map((a) => ({ id: a[0], name: a[1], cat: a[2], price: a[3], qty: a[4], min: a[5] }));

// ===== Testing / demo account settings =====
// The demo account is NOT an admin. Set enabled to false before real use to hide the demo button.
const DEMO = { enabled: true, id: "106566", password: "AaBb!23AaBb!23" };
Object.assign(M, {
  demoLogin: "Demo account filled in. Review it, then click Login.",
  demoReg: "Test details filled in. Review or edit them, then click Register.",
  demoExists: "This test account is already registered. Go to Login and click Test Account."
});
