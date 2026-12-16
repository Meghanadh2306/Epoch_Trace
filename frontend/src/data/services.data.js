import {
  Database,
  MessageSquare,
  Headphones,
  Eye,
  Globe2,
  Lightbulb,
  Code,
  Briefcase,
} from 'lucide-react';

/**
 * Core services offered by EpochTrace.
 */
export const SERVICES_DATA = [
  {
    id: 'annotation',
    icon: Database,
    title: 'AI Data Annotation',
    description: 'Image, video, LiDAR, and 3D annotation for computer vision models.',
    deliverables: ['2D & 3D bounding boxes', 'LiDAR point clouds', 'Polygon segmentation'],
    formats: 'COCO, YOLO, Parquet',
  },
  {
    id: 'nlp',
    icon: MessageSquare,
    title: 'NLP Services',
    description: 'Text classification, NER, sentiment analysis and language understanding.',
    deliverables: ['Named entity recognition', 'Intent & sentiment tagging', 'RLHF & instruction pairs'],
    formats: 'JSONL, CoNLL-U, CSV',
  },
  {
    id: 'audio',
    icon: Headphones,
    title: 'Audio Services',
    description: 'Speech transcription, audio labeling, and speaker identification.',
    deliverables: ['Multi-speaker diarization', 'Phonetic transcription', 'Acoustic event tagging'],
    formats: 'WAV, WebVTT, TextGrid',
  },
  {
    id: 'vision',
    icon: Eye,
    title: 'Computer Vision',
    description: 'Object detection, segmentation, keypoint annotation and tracking.',
    deliverables: ['Frame-by-frame tracking', 'Keypoint landmarks', 'Document OCR labeling'],
    formats: 'Pascal VOC, Mask JSON',
  },
  {
    id: 'localization',
    icon: Globe2,
    title: 'Translation & Localization',
    description: 'Translation, localization, interpretation and multilingual transcription.',
    deliverables: ['Human-native translation', 'Regional dialect adaptation', 'Multilingual bitext QA'],
    formats: 'TMX, XLIFF, UTF-8 JSON',
  },
  {
    id: 'consulting',
    icon: Lightbulb,
    title: 'AI Consulting',
    description: 'AI strategy, data architecture, and digital transformation consulting.',
    deliverables: ['Annotation schema design', 'Data quality audits', 'Guideline documentation'],
    formats: 'SOP & Schema Specs',
  },
  {
    id: 'software',
    icon: Code,
    title: 'SaaS & Software',
    description: 'Proprietary platforms, automation tools, APIs and cloud infrastructure.',
    deliverables: ['Ingestion pipelines', 'Pre-annotation automation', 'Cloud bucket connectors'],
    formats: 'REST API, S3 Export',
  },
  {
    id: 'bpo',
    icon: Briefcase,
    title: 'BPO & KPO',
    description: 'Data management, content moderation and business process outsourcing.',
    deliverables: ['Content moderation', 'Compliance verification', 'Structured data operations'],
    formats: 'Dedicated Ops Workflows',
  },
];
