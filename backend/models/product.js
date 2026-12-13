const mongoose = require("mongoose");

// =========================
// Variant Schema
// =========================

const variantSchema = new mongoose.Schema({

    name: String,        // 250g, Pack of 2

    weight: String,

    price: Number,

    mrp: Number,

    stock: {
        type: Number,
        default: 99
    },

    image: {
        type: String,
        default: ""
    }

}, { _id: false });


// =========================
// Product Schema
// =========================

const productSchema = new mongoose.Schema({

    id: Number,

    // Basic
    name: String,

    brand: String,

    category: String,

    description: String,

   // Pricing
price: Number,

mrp: Number,

discount: String,

// First Order Offer
firstOrderOffer: {
    type: Boolean,
    default: false
},

firstOrderOfferPrice: {
    type: Number,
    default: null
},
    // Inventory
    weight: String,

    stock: Number,

    shelfLifeDays: {
    type: Number,
    default: null
},


// Extra Product Details
extraDetails: {
    type: [
        {
            label: String,
            value: String
        }
    ],
    default: []
},

    sku: {
        type: String,
        default: ""
    },

    // Images
    image: String,

    gallery: {
        type: [String],
        default: []
    },

    // Variants
    variants: {
        type: [variantSchema],
        default: []
    },

    // Ratings
    rating: {
        type: Number,
        default: 4.5
    },

    reviewCount: {
        type: Number,
        default: 99
    },

    // Seller
    seller: {
    type: String,
    default: "Orymart"
},

    // Homepage Sections
    todayDeal: {
        type: Boolean,
        default: false
    },

    featured: {
        type: Boolean,
        default: false
    },

    bestSeller: {
        type: Boolean,
        default: false
    },

    newArrival: {
        type: Boolean,
        default: false
    },

    trending: {
        type: Boolean,
        default: false
    },

    // Product Status
    isActive: {
        type: Boolean,
        default: true
    }

}, {

    timestamps: true

});

module.exports = mongoose.model("Product", productSchema);