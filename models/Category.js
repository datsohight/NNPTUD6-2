const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  slug: {
    type: String,
    required: true,
    unique: true
  },
  image: {
    type: String,
    default: ''
  },
  deletedAt: {
    type: Date,
    default: null
  }
}, { timestamps: true });

// Soft delete method
categorySchema.methods.softDelete = function() {
  this.deletedAt = new Date();
  return this.save();
};

// Static method to find non-deleted categories
categorySchema.statics.findActive = function() {
  return this.find({ deletedAt: null });
};

// Index for slug queries
categorySchema.index({ slug: 1 });

module.exports = mongoose.model('Category', categorySchema);

