# Retrieval evaluation

Corpus: 7854 articles. All questions target laws excluded from training.

## Questions, vi (28)

| System | recall@1 | recall@5 | recall@10 | precision@5 | f1@5 | mrr@10 | ndcg@10 |
|---|---|---|---|---|---|---|---|
| bm25 | 0.000 | 0.000 | 0.036 | 0.000 | 0.000 | 0.004 | 0.011 |
| pretrained | 0.179 | 0.411 | 0.482 | 0.093 | 0.150 | 0.306 | 0.339 |
| finetuned | 0.214 | 0.304 | 0.536 | 0.071 | 0.114 | 0.314 | 0.358 |
| questions | 0.321 | 0.625 | 0.786 | 0.136 | 0.221 | 0.481 | 0.546 |
| hybrid_pretrained0.5 | 0.000 | 0.268 | 0.375 | 0.064 | 0.102 | 0.141 | 0.194 |
| hybrid_pretrained0.8 | 0.179 | 0.375 | 0.482 | 0.086 | 0.138 | 0.304 | 0.337 |
| hybrid_finetuned0.5 | 0.000 | 0.304 | 0.304 | 0.071 | 0.114 | 0.133 | 0.173 |
| hybrid_finetuned0.8 | 0.214 | 0.304 | 0.536 | 0.071 | 0.114 | 0.313 | 0.356 |
| hybrid_questions0.5 | 0.036 | 0.375 | 0.589 | 0.086 | 0.138 | 0.229 | 0.312 |
| hybrid_questions0.8 | 0.286 | 0.625 | 0.786 | 0.136 | 0.221 | 0.457 | 0.528 |

## Questions, en (28)

| System | recall@1 | recall@5 | recall@10 | precision@5 | f1@5 | mrr@10 | ndcg@10 |
|---|---|---|---|---|---|---|---|
| bm25 | 0.304 | 0.500 | 0.607 | 0.114 | 0.184 | 0.413 | 0.456 |
| pretrained | 0.464 | 0.625 | 0.821 | 0.136 | 0.221 | 0.579 | 0.628 |
| finetuned | 0.250 | 0.429 | 0.607 | 0.100 | 0.160 | 0.355 | 0.406 |
| questions | 0.536 | 0.857 | 0.929 | 0.186 | 0.303 | 0.682 | 0.737 |
| hybrid_pretrained0.5 | 0.357 | 0.571 | 0.786 | 0.129 | 0.207 | 0.491 | 0.560 |
| hybrid_pretrained0.8 | 0.357 | 0.679 | 0.786 | 0.150 | 0.243 | 0.506 | 0.570 |
| hybrid_finetuned0.5 | 0.214 | 0.571 | 0.750 | 0.129 | 0.207 | 0.407 | 0.485 |
| hybrid_finetuned0.8 | 0.286 | 0.571 | 0.750 | 0.129 | 0.207 | 0.432 | 0.506 |
| hybrid_questions0.5 | 0.357 | 0.714 | 0.857 | 0.157 | 0.255 | 0.541 | 0.616 |
| hybrid_questions0.8 | 0.429 | 0.750 | 0.929 | 0.164 | 0.267 | 0.609 | 0.685 |

## English article to Chinese article, unseen laws (504)

| System | recall@1 | recall@5 | recall@10 | precision@5 | f1@5 | mrr@10 | ndcg@10 |
|---|---|---|---|---|---|---|---|
| pretrained | 0.318 | 0.550 | 0.649 | 0.110 | 0.183 | 0.421 | 0.475 |
| finetuned | 0.960 | 0.980 | 0.990 | 0.196 | 0.327 | 0.971 | 0.975 |
| questions | 0.865 | 0.962 | 0.974 | 0.193 | 0.321 | 0.908 | 0.924 |

## Served model

questions: it has the higher MRR@10 on the questions ({"pretrained": 0.4422, "finetuned": 0.3349, "questions": 0.5814}). That choice was made on this same small set.

## Refusing off-topic questions

{"model": "questions", "threshold": 0.5279, "answered_on_topic": 0.982, "refused_off_topic": 1.0, "off_topic_queries": 12}

The questions were written by the assistant from the article texts; they are not user data and no lawyer checked them.
