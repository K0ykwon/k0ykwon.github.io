export default {
  "title": "Waste Classification — Inside an Image Classifier",
  "subtitle": "An interactive visual guide in Korean",
  "summary": "Follow a can, a plastic bottle, and a sheet of paper through real EfficientNet-B2 feature maps. A Korean visual guide to CNNs, learning, and MBConv for high school students.",
  "sections": [
    {
      "id": "chapter-1",
      "title": "Pictures as numbers",
      "html": "<p>An RGB image is a grid of numbers. Explore the pixel values in the selected photograph.</p><p><a href=\"blog/ichs-ai-visual-guide/#chapter-1\">Read this chapter in the Korean interactive article →</a></p>"
    },
    {
      "id": "chapter-2",
      "title": "What changes during learning?",
      "html": "<p>The B2 feature extractor stays fixed while a small classifier updates its weights. The learning button runs real gradient steps on three example photos.</p><p><a href=\"blog/ichs-ai-visual-guide/#chapter-2\">Read this chapter in the Korean interactive article →</a></p>"
    },
    {
      "id": "chapter-3",
      "title": "How a CNN reads an image",
      "html": "<p>Small filters combine neighboring values into feature maps. Repeated layers combine information over wider areas of the image.</p><p><a href=\"blog/ichs-ai-visual-guide/#chapter-3\">Read this chapter in the Korean interactive article →</a></p>"
    },
    {
      "id": "chapter-4",
      "title": "Inside an MBConv block",
      "html": "<p>Compare actual maps before and after expansion, depthwise convolution, SE scaling, projection, and residual addition.</p><p><a href=\"blog/ichs-ai-visual-guide/#chapter-4\">Read this chapter in the Korean interactive article →</a></p>"
    },
    {
      "id": "chapter-5",
      "title": "The complete EfficientNet-B2",
      "html": "<p>Follow the network from an input image to 1,408 pooled feature values.</p><p><a href=\"blog/ichs-ai-visual-guide/#chapter-5\">Read this chapter in the Korean interactive article →</a></p>"
    },
    {
      "id": "chapter-6",
      "title": "From features to a class",
      "html": "<p>Standardized features receive class-specific weights. The resulting scores are converted into six probabilities.</p><p><a href=\"blog/ichs-ai-visual-guide/#chapter-6\">Read this chapter in the Korean interactive article →</a></p>"
    },
    {
      "id": "chapter-7",
      "title": "What does 89.97% mean?",
      "html": "<p>The historical comparison recorded 341 correct predictions out of 379 test photos. The visualization uses a separately fitted classifier and labels that distinction explicitly.</p><p><a href=\"blog/ichs-ai-visual-guide/#chapter-7\">Read this chapter in the Korean interactive article →</a></p>"
    }
  ],
  "sourceText": [
    {
      "title": "ICHS-2026 Waste Classification",
      "detail": "Project materials and the historical 89.97% comparison result."
    },
    {
      "title": "TrashNet",
      "detail": "The original waste photographs used by the visualization."
    },
    {
      "title": "Transformer Explainer",
      "detail": "Reference for the connected overview and expandable calculation stages."
    }
  ]
};
