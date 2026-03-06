const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  slug: {
    type: String,
    required: true
  },
  image: {
    type: String,
    default: ''
  },
  price: {
    type: Number,
    default: 0
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  deletedAt: {
    type: Date,
    default: null
  }
}, { timestamps: true });

// Soft delete method
productSchema.methods.softDelete = function() {
  this.deletedAt = new Date();
  return this.save();
};

// Static method to find non-deleted products
productSchema.statics.findActive = function() {
  return this.find({ deletedAt: null });
};

// Index for category queries
productSchema.index({ category: 1 });

module.exports = mongoose.model('Product', productSchema);

