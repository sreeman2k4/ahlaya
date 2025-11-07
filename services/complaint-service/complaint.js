

const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  
  checkin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Checkinregister',
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    enum: ["electrical","plumbing","maintenance","wallsAndFurniture","others"],
    required: true,
  },
  priority: {
    type: String,
    enum: ['low','medium','high'],
    default: 'medium',
  },
  status: {
    type: String,
    enum: ['needsAttention', 'resolved', 'inProgress'],
    default: 'needsAttention',
  },
  images: [{ url: String, blobName: String }],
  notes: [
    {
      note: String,
      createdAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  resolvedAt: {
    type: Date,
  },
},{timestamps:true});

complaintSchema.index({ checkin : 1});
const  Complaint= mongoose.model('Complaint', complaintSchema);
module.exports=Complaint;