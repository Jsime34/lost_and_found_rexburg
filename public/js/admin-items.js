// admin-items.js: employee tools for found items (promised features #2 and #7).
//   - shrinkPhoto: makes a small JPEG from a photo the employee picked
//   - removeItem: deletes an item and its private details
//   - setItemStatus: marks an item "donated" (or back to "available")
//
// Only the work lives here. The form and the "All Items" list that use these
// functions are in script.js ("EMPLOYEE ADDS FOUND ITEM", "ALL ITEMS FOR EMPLOYEES").
// The security rules only let employees change items.

import { db, doc, updateDoc, writeBatch } from "./firebase.js";


// Photos are saved inside the item (see docs/DATA.md), so they must stay small:
// Firestore documents can't be bigger than 1 MB, and every visitor downloads them.
const MAX_SIDE = 600;           // longest side in pixels
const MAX_PHOTO_LENGTH = 450000; // characters; the security rules allow up to 500,000


// Turns the picked photo into a small JPEG "data URL" (text we can save in Firestore).
// Rejects with a friendly message if the browser can't read the file.
export function shrinkPhoto(file) {

    return new Promise(function(resolve, reject) {

        if (!file.type.startsWith("image/")) {
            reject(new Error("Please choose a photo (JPG or PNG)."));
            return;
        }

        const image = new Image();
        const fileUrl = URL.createObjectURL(file);

        image.onload = function() {

            URL.revokeObjectURL(fileUrl);

            // Scale down so the longest side is at most MAX_SIDE (never scale up).
            const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));

            const canvas = document.createElement("canvas");
            canvas.width = Math.round(image.width * scale);
            canvas.height = Math.round(image.height * scale);

            const context = canvas.getContext("2d");

            // White background, so transparent PNGs don't turn black as JPEGs.
            context.fillStyle = "#ffffff";
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(image, 0, 0, canvas.width, canvas.height);

            // Try good quality first, then lower it if the photo is still too big.
            for (const quality of [0.75, 0.6, 0.45]) {

                const dataUrl = canvas.toDataURL("image/jpeg", quality);

                if (dataUrl.length <= MAX_PHOTO_LENGTH) {
                    resolve(dataUrl);
                    return;
                }
            }

            reject(new Error("This photo is too detailed to save. Try a different one."));
        };

        image.onerror = function() {

            URL.revokeObjectURL(fileUrl);

            // e.g. iPhone HEIC photos in browsers that can't open them
            reject(new Error("This browser can't open that photo format. Please use a JPG or PNG."));
        };

        image.src = fileUrl;
    });
}


// Deletes the item AND its private details in one batch (both or neither).
// Claims and pickups that mention it keep their copy of the item's name.
export async function removeItem(itemId) {

    const batch = writeBatch(db);

    batch.delete(doc(db, "items", itemId));
    batch.delete(doc(db, "itemSecrets", itemId));

    await batch.commit();
}


// "available" or "donated". (Recording a pickup sets "picked_up" in pickups.js.)
// Search hides donated and picked-up items.
export async function setItemStatus(itemId, status) {

    await updateDoc(doc(db, "items", itemId), {
        status: status
    });
}
