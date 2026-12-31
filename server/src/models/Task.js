const mongoose = require('mongoose');

const CATEGORIES = ['Personal', 'Professional'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [200, 'Title can be max 200 characters'],
    },
    category: {
      type: String,
      enum: {
        values: CATEGORIES,
        message: 'Category must be Personal or Professional',
      },
      default: 'Personal',
    },
    completed: {
      type: Boolean,
      default: false,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    // used for drag and drop ordering
    position: {
      type: Number,
      default: 0,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

taskSchema.statics.CATEGORIES = CATEGORIES;

module.exports = mongoose.model('Task', taskSchema);
