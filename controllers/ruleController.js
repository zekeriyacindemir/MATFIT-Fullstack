const Rule = require("../models/Rule");

exports.createRule = async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title || !description)
      return res.status(400).json({ error: "Başlık ve açıklama zorunludur." });
    const rule = new Rule({ title, description });
    await rule.save();
    res.status(201).json(rule);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getAllRules = async (req, res) => {
  try {
    const rules = await Rule.find();
    res.json(rules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteRule = async (req, res) => {
  try {
    const rule = await Rule.findByIdAndDelete(req.params.id);
    if (!rule) return res.status(404).json({ error: "Kural bulunamadı." });
    res.json({ message: "Kural silindi." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
