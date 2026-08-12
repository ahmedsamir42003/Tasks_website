-- ============================================================================
-- SEED DATA — run once after 0001_init.sql (safe to re-run: it clears and
-- re-inserts shared/public tables only; it never touches per-user data).
-- ============================================================================

truncate table public.topics cascade;
truncate table public.stages cascade;
truncate table public.achievements cascade;
truncate table public.interview_questions cascade;

-- ========================= STAGES ===========================================
insert into public.stages (name, description, color, icon, start_date, deadline, order_index) values
  ('RAG Foundations',            'RAG fundamentals + a full end-to-end RAG project.',                 '#22C55E', 'Layers',      '2026-08-11', '2026-08-31', 1),
  ('Machine Learning + DL',      'Classical ML, data prep, and deep learning foundations.',           '#3B82F6', 'BrainCircuit','2026-09-01', '2026-09-30', 2),
  ('Hands-on LLM Engineering',   'Hands-On Large Language Models — chapter by chapter + LLM lab.',    '#A855F7', 'Bot',         '2026-10-01', '2026-10-31', 3),
  ('MLOps + SQL + AWS',          'Experiment tracking, deployment, CI/CD, SQL, and core AWS services.','#FB923C', 'Cloud',       '2026-10-01', '2026-10-31', 4),
  ('Interview War Room',         'CV, portfolio, mock interviews, and final revision.',               '#F43F5E', 'Target',      '2026-11-01', null,         5)
on conflict do nothing;

-- ========================= STAGE 2 TOPICS ===================================
do $$
declare s2 uuid;
begin
  select id into s2 from public.stages where order_index = 2;

  insert into public.topics (stage_id, name, description, importance, estimated_hours, order_index) values
  -- Data preparation
  (s2, 'Data Cleaning',                 'Missing values, outliers, duplicates, noise handling.',                 'critical', 3, 1),
  (s2, 'Feature Engineering',           'Encoding, scaling, normalization, standardization, binning, log transforms.', 'critical', 4, 2),
  (s2, 'Feature Selection',             'Filter, wrapper, and embedded selection methods.',                       'high',     2, 3),
  (s2, 'Imbalanced Data',               'Oversampling, undersampling, SMOTE.',                                    'high',     2, 4),
  (s2, 'Train / Validation / Test Split','Proper splitting strategy and why it matters.',                         'critical', 1, 5),
  (s2, 'Data Leakage',                  'Common causes and how to prevent it.',                                   'critical', 1, 6),
  -- ML fundamentals
  (s2, 'Bias-Variance Tradeoff',        'Core theory behind under/overfitting.',                                  'critical', 2, 7),
  (s2, 'Overfitting vs Underfitting',   'Diagnosis and remedies.',                                                 'critical', 1, 8),
  (s2, 'Classification Metrics',        'Accuracy, Precision, Recall, F1, ROC-AUC.',                               'critical', 3, 9),
  (s2, 'Regression Metrics',            'MAE, MSE, RMSE, R².',                                                     'high',     2, 10),
  (s2, 'Clustering Metrics',            'Silhouette Score, Inertia.',                                              'medium',   1, 11),
  (s2, 'K-Fold Cross Validation',       'Proper model evaluation.',                                                'high',     1, 12),
  -- Classical ML: linear
  (s2, 'Linear Regression',             'How it works, assumptions, hands-on.',                                   'high',     2, 13),
  (s2, 'Logistic Regression',           'How it works, assumptions, hands-on.',                                   'high',     2, 14),
  (s2, 'Regularization (L1/L2)',        'Ridge, Lasso, ElasticNet.',                                               'high',     2, 15),
  -- Classical ML: tree-based
  (s2, 'Decision Trees',                'Splits, impurity, pruning, hands-on.',                                   'critical', 3, 16),
  (s2, 'Random Forest',                 'Bagging, feature importance, hands-on.',                                 'critical', 3, 17),
  (s2, 'Gradient Boosting',             'XGBoost/LightGBM style boosting, hands-on.',                              'critical', 4, 18),
  -- Classical ML: clustering
  (s2, 'K-Means',                       'Centroid-based clustering, hands-on.',                                   'medium',   2, 19),
  (s2, 'DBSCAN',                        'Density-based clustering, hands-on.',                                    'medium',   2, 20),
  (s2, 'HDBSCAN',                       'Hierarchical density-based clustering.',                                  'low',      1, 21),
  (s2, 'Hierarchical Clustering',       'Agglomerative clustering, dendrograms.',                                  'low',      1, 22),
  -- Classical ML: other
  (s2, 'KNN',                           'Instance-based learning, hands-on.',                                     'medium',   2, 23),
  (s2, 'SVM',                           'Margins, kernels, hands-on.',                                            'medium',   2, 24),
  -- Deep learning
  (s2, 'Neural Networks: Perceptron',   'Single-unit computation.',                                                'high',     1, 25),
  (s2, 'Forward & Backpropagation',     'Core training mechanism of neural nets.',                                 'critical', 3, 26),
  (s2, 'Activation Functions',          'Sigmoid, Tanh, ReLU, Leaky ReLU, Softmax, GELU.',                         'high',     2, 27),
  (s2, 'Vanishing/Exploding Gradients', 'Causes, BatchNorm, residual connections, gradient clipping.',             'high',     2, 28),
  (s2, 'Overfitting in Deep Nets',      'Dropout, regularization, early stopping, augmentation.',                  'high',     2, 29),
  (s2, 'Optimization Algorithms',       'GD, SGD, mini-batch, momentum, RMSProp, Adam, AdamW.',                    'critical', 3, 30),
  (s2, 'CNN Fundamentals',              'Convolution, kernels, feature maps, pooling, stride, padding.',           'high',     3, 31),
  (s2, 'Sequential Modeling',           'Placeholder — expand later (RNN/LSTM/Transformers).',                     'medium',   2, 32);
end $$;

-- ========================= STAGE 3 TOPICS ===================================
do $$
declare s3 uuid;
begin
  select id into s3 from public.stages where order_index = 3;

  insert into public.topics (stage_id, name, description, importance, estimated_hours, order_index) values
  (s3, 'Ch1 — Intro to LLMs',                 'Read, understand, code, experiment, notes.', 'critical', 3, 1),
  (s3, 'Ch2 — Tokens & Embeddings',           'Read, understand, code, experiment, notes.', 'critical', 3, 2),
  (s3, 'Ch3 — Looking Inside LLMs',           'Read, understand, code, experiment, notes.', 'high',     3, 3),
  (s3, 'Ch4 — Text Classification',           'Read, understand, code, experiment, notes.', 'high',     3, 4),
  (s3, 'Ch5 — Text Clustering & Topic Modeling','Read, understand, code, experiment, notes.', 'medium', 3, 5),
  (s3, 'Ch6 — Prompt Engineering',            'Read, understand, code, experiment, notes.', 'critical', 3, 6),
  (s3, 'Ch7 — Advanced Text Generation',      'Read, understand, code, experiment, notes.', 'high',     3, 7),
  (s3, 'Ch8 — Semantic Search & RAG',         'Read, understand, code, experiment, notes.', 'critical', 4, 8),
  (s3, 'Ch9 — Multimodal LLMs',               'Read, understand, code, experiment, notes.', 'medium',   2, 9),
  (s3, 'Ch10 — Fine-tuning for Classification','Read, understand, code, experiment, notes.', 'high',    3, 10),
  (s3, 'Ch11 — Fine-tuning Generation Models', 'Read, understand, code, experiment, notes.', 'critical', 4, 11),
  (s3, 'LLM Project Lab',                     'Problem, architecture, model, dataset, prompting, RAG, fine-tuning, evaluation, latency, cost, deployment.', 'critical', 6, 12);
end $$;

-- ========================= STAGE 4 TOPICS ===================================
do $$
declare s4 uuid;
begin
  select id into s4 from public.stages where order_index = 4;

  insert into public.topics (stage_id, name, description, importance, estimated_hours, order_index) values
  -- MLOps
  (s4, 'Experiment Tracking',       'MLflow/W&B style tracking.',                    'high',     2, 1),
  (s4, 'ML Pipelines',              'Orchestrating training/eval pipelines.',        'high',     3, 2),
  (s4, 'Model Deployment',          'Serving models in production.',                 'critical', 3, 3),
  (s4, 'Docker',                    'Containerizing ML services.',                   'critical', 3, 4),
  (s4, 'Kubernetes',                'Orchestrating containers at scale.',            'medium',   3, 5),
  (s4, 'CI/CD for ML',              'Automated testing & deployment pipelines.',     'high',     2, 6),
  (s4, 'Monitoring',                'Logging, alerting, observability for ML.',      'high',     2, 7),
  (s4, 'Model Evaluation in Prod',  'Online vs offline evaluation.',                 'medium',   2, 8),
  (s4, 'Data Drift',                'Detecting and handling input distribution shift.','high',   2, 9),
  (s4, 'Model Drift',               'Detecting and handling performance decay.',     'high',     2, 10),
  (s4, 'ML System Design',          'End-to-end system design interviews.',          'critical', 4, 11),
  -- SQL
  (s4, 'SQL: SELECT / WHERE / ORDER BY', 'Core query fundamentals.',                 'critical', 1, 12),
  (s4, 'SQL: GROUP BY / HAVING',         'Aggregation fundamentals.',                'critical', 1, 13),
  (s4, 'SQL: JOINs (INNER/LEFT/RIGHT)',  'Combining tables.',                        'critical', 2, 14),
  (s4, 'SQL: UNION',                     'Combining result sets.',                   'medium',   1, 15),
  (s4, 'SQL: Subqueries & CTEs',         'Nested and reusable queries.',             'critical', 2, 16),
  (s4, 'SQL: Window Functions',          'RANK, ROW_NUMBER, running totals.',        'critical', 2, 17),
  (s4, 'SQL: CASE WHEN',                 'Conditional logic in queries.',            'medium',   1, 18),
  (s4, 'SQL: Date & String Functions',   'Common data wrangling functions.',         'medium',   1, 19),
  (s4, 'SQL: Ranking & Aggregations',    'Combining ranking with aggregation.',      'high',     1, 20),
  -- AWS
  (s4, 'AWS: S3',        'Object storage for datasets/artifacts.', 'high',     1, 21),
  (s4, 'AWS: EC2',       'Compute instances for training/serving.', 'high',   1, 22),
  (s4, 'AWS: IAM',       'Identity, roles, and permissions.',      'critical', 1, 23),
  (s4, 'AWS: Lambda',    'Serverless functions.',                  'medium',   1, 24),
  (s4, 'AWS: ECR',       'Container image registry.',              'medium',   1, 25),
  (s4, 'AWS: ECS',       'Container orchestration.',               'medium',   1, 26),
  (s4, 'AWS: EKS',       'Managed Kubernetes.',                    'low',      1, 27),
  (s4, 'AWS: CloudWatch','Monitoring and logging.',                'high',     1, 28),
  (s4, 'AWS: RDS',       'Managed relational databases.',          'medium',   1, 29),
  (s4, 'AWS: VPC',       'Networking fundamentals.',                'medium',   1, 30),
  (s4, 'AWS: SageMaker', 'Managed ML training/deployment.',        'high',     2, 31);
end $$;

-- ========================= ACHIEVEMENTS =====================================
insert into public.achievements (name, description, icon, xp_reward, requirement_type, requirement_value) values
  ('First Week Complete',     'Studied consistently for your first 7 days.',            'CalendarCheck', 50,  'streak',          7),
  ('ML Fundamentals',         'Completed every ML Fundamentals topic.',                 'BrainCircuit',   40,  'stage_topics',    2),
  ('RAG Engineer',            'Completed the RAG Foundations stage.',                   'Layers',         100, 'stage_completed', 1),
  ('LLM Builder',             'Completed the Hands-on LLM stage.',                      'Bot',            100, 'stage_completed', 3),
  ('Cloud Ready',             'Completed every AWS topic.',                             'Cloud',          60,  'stage_topics',    4),
  ('MLOps Ready',             'Completed the MLOps + SQL + AWS stage.',                 'Workflow',       100, 'stage_completed', 4),
  ('Interview Ready',         'Reached "Interview Ready" confidence on 25 questions.',  'Mic',            80,  'confidence_25',   25),
  ('AI Engineer Candidate',   'Reached Level 8.',                                       'Rocket',         150, 'level',           8),
  ('Century Club',            'Logged 100 total study hours.',                          'Flame',          75,  'total_hours',     100),
  ('Mock Interview Veteran',  'Completed 5 mock interviews.',                           'Users',          60,  'mock_count',      5)
on conflict do nothing;

-- ========================= INTERVIEW QUESTIONS ===============================
insert into public.interview_questions (category, question, difficulty, ideal_answer, topic) values
-- AI Engineer
('AI Engineer', 'Walk me through how you would design a production RAG system end to end.', 'hard', 'Cover ingestion, chunking strategy, embedding model choice, vector DB, retrieval + reranking, prompt construction, generation, evaluation (retrieval + answer quality), latency/cost tradeoffs, and monitoring/feedback loops.', 'RAG'),
('AI Engineer', 'How do you decide between fine-tuning and RAG for a given use case?', 'medium', 'RAG for knowledge that changes often or is too large to bake into weights; fine-tuning for style/behavior adaptation or when latency/cost of long context is prohibitive. Often used together.', 'LLM'),
('AI Engineer', 'How would you reduce hallucinations in an LLM-powered application?', 'medium', 'Grounding via retrieval, citation requirements, structured output constraints, lower temperature, self-consistency checks, and evaluation with a groundedness metric.', 'LLM'),
('AI Engineer', 'What tradeoffs do you consider when choosing a vector database?', 'medium', 'Discuss indexing algorithm (HNSW/IVF), latency vs recall, filtering support, scalability, hosted vs self-managed, and cost.', 'RAG'),
('AI Engineer', 'How do you evaluate the quality of a RAG pipeline?', 'hard', 'Separate retrieval metrics (recall@k, MRR) from generation metrics (faithfulness, relevance, answer correctness), and mention frameworks like RAGAS.', 'RAG'),
-- Machine Learning
('Machine Learning', 'Explain the bias-variance tradeoff.', 'easy', 'High bias underfits (too simple), high variance overfits (too sensitive to training data). Total error = bias² + variance + irreducible error.', 'ML Fundamentals'),
('Machine Learning', 'When would you choose Random Forest over Gradient Boosting?', 'medium', 'Random Forest is more robust to noise, easier to tune, parallelizable; Gradient Boosting often has higher accuracy but is more prone to overfitting and slower to train.', 'Tree-Based Models'),
('Machine Learning', 'How do you handle class imbalance in a classification problem?', 'medium', 'Resampling (SMOTE, undersampling), class weights, appropriate metrics (F1, PR-AUC instead of accuracy), and threshold tuning.', 'Data Preparation'),
('Machine Learning', 'What is data leakage and how do you prevent it?', 'medium', 'When information from outside the training set leaks into the model, e.g. fitting scalers on the full dataset. Prevent with proper train/test splitting and pipeline discipline.', 'Data Preparation'),
('Machine Learning', 'Explain precision vs recall and when you would optimize for each.', 'easy', 'Precision: of predicted positives, how many are correct. Recall: of actual positives, how many were found. Optimize precision when false positives are costly, recall when false negatives are costly.', 'Metrics'),
-- Data Science
('Data Science', 'How would you approach an A/B test where results are statistically significant but not practically significant?', 'medium', 'Discuss effect size vs p-value, business impact, and sample size effects on significance.', 'Experimentation'),
('Data Science', 'How do you detect and handle outliers in a dataset?', 'easy', 'IQR/Z-score methods, visualization (box plots), and domain-aware decisions about removal vs transformation vs keeping them.', 'Data Cleaning'),
-- Deep Learning
('Deep Learning', 'Why do vanishing gradients occur and how do you mitigate them?', 'medium', 'Repeated multiplication of small gradients through many layers/activations like sigmoid. Mitigate with ReLU-family activations, BatchNorm, residual connections, careful initialization.', 'Training Problems'),
('Deep Learning', 'Compare Adam and SGD with momentum.', 'medium', 'Adam adapts per-parameter learning rates using first/second moment estimates, converges faster but can generalize worse; SGD+momentum is simpler and sometimes generalizes better with proper tuning.', 'Optimization'),
('Deep Learning', 'What does a convolution operation actually compute, intuitively?', 'easy', 'A sliding dot product between a learned kernel and local regions of the input, producing a feature map that highlights where a pattern occurs.', 'CNN'),
-- RAG
('RAG', 'How do you choose a chunking strategy for a RAG system?', 'medium', 'Balance chunk size against context needs; consider semantic/recursive chunking over fixed-size, overlap to preserve context, and document structure awareness.', 'Chunking'),
('RAG', 'What is reranking and why is it useful?', 'medium', 'A second-stage model that reorders initially retrieved documents using finer-grained relevance signals (e.g. cross-encoders), improving precision at the top of the results.', 'Retrieval'),
-- LLM
('LLM', 'Explain how tokenization affects model behavior.', 'medium', 'Tokenization determines vocabulary granularity, affecting how numbers, rare words, and non-English text are represented, which impacts reasoning and cost.', 'Tokens'),
('LLM', 'What is the difference between prompt engineering and fine-tuning?', 'easy', 'Prompt engineering shapes behavior at inference time without changing weights; fine-tuning updates model weights on task-specific data for more durable behavior change.', 'Prompting'),
-- MLOps
('MLOps', 'How would you detect data drift in production?', 'medium', 'Compare live feature distributions to training distributions using statistical tests (KS test, PSI) and monitor prediction distribution shifts over time.', 'Data Drift'),
('MLOps', 'Describe a CI/CD pipeline for an ML model.', 'hard', 'Cover code + data + model versioning, automated tests (unit + data validation), training pipeline triggers, model evaluation gates, staged rollout (canary/shadow), and rollback strategy.', 'CI/CD'),
-- SQL
('SQL', 'Write a query to find the second highest salary per department.', 'medium', 'Use a window function like DENSE_RANK() partitioned by department ordered by salary descending, then filter rank = 2.', 'Window Functions'),
('SQL', 'Explain the difference between INNER JOIN and LEFT JOIN.', 'easy', 'INNER JOIN returns only matching rows in both tables; LEFT JOIN returns all rows from the left table plus matches from the right, with NULLs where there is no match.', 'JOINs'),
-- AWS
('AWS', 'How would you deploy a model for low-latency inference on AWS?', 'medium', 'Options include SageMaker real-time endpoints, ECS/EKS with autoscaling, or Lambda for lightweight models; discuss cold starts, autoscaling, and cost tradeoffs.', 'SageMaker'),
('AWS', 'What is the principle of least privilege and how do you apply it with IAM?', 'easy', 'Grant only the permissions required for a task using scoped IAM roles/policies rather than broad admin access.', 'IAM'),
-- Python
('Python', 'What is the difference between a list and a generator in Python?', 'easy', 'A list holds all elements in memory; a generator lazily yields items one at a time, saving memory for large or infinite sequences.', 'Python Basics'),
('Python', 'How does the GIL affect multi-threaded Python programs?', 'medium', 'The Global Interpreter Lock allows only one thread to execute Python bytecode at a time, limiting CPU-bound parallelism; use multiprocessing or async I/O instead for those cases.', 'Concurrency'),
-- System Design
('System Design', 'Design a system to serve personalized recommendations at scale.', 'hard', 'Cover data pipeline, feature store, candidate generation, ranking model, caching, online/offline evaluation, and latency budget.', 'ML System Design'),
-- Behavioral
('Behavioral', 'Tell me about a time you had to learn a new technology quickly.', 'easy', 'Use STAR: situation, task, action, result — focus on your learning process and the concrete outcome.', 'Behavioral'),
('Behavioral', 'Describe a project that failed or went wrong. What did you learn?', 'medium', 'Be honest about the failure, focus on root cause analysis and the concrete change in approach afterward.', 'Behavioral')
on conflict do nothing;
