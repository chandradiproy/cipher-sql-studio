const mongoose = require("mongoose");

const ColumnSchema = new mongoose.Schema(
  {
    columnName: {
      type: String,
      required: true,
    },
    dataType: {
      type: String,
      required: true,
    },
  },
  {
    _id: false,
  },
);

const TableSchema = new mongoose.Schema(
  {
    tableName: {
      type: String,
      required: true,
    },
    columns: [ColumnSchema],
    rows: [mongoose.Schema.Types.Mixed],
  },
  {
    _id: false,
  },
);

const AssignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
      enum: ["Easy", "Medium", "Hard"],
    },
    question: {
      type: String,
      required: true,
    },
    sampleTables: [TableSchema],
    expectedOutput: {
      type: { type: String, required: true },
      value: mongoose.Schema.Types.Mixed,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Assignment", AssignmentSchema);
