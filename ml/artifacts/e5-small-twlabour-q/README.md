---
tags:
- sentence-transformers
- sentence-similarity
- feature-extraction
- dense
- generated_from_trainer
- dataset_size:4458
- loss:MultipleNegativesRankingLoss
base_model: intfloat/multilingual-e5-small
widget:
- source_sentence: 'query: Bảo hiểm y tế bao gồm những quyền lợi khám chữa bệnh nào?'
  sentences:
  - 'passage: 勞工保險條例 醫療給付分門診及住院診療。'
  - 'passage: 勞動部勞工保險局組織法 本法施行日期，由行政院以命令定之。'
  - 'passage: 技術士技能檢定規費收費標準 學科測試費，每人每次新臺幣二百二十元。'
- source_sentence: 'query: BLI has set up special funds to process relevant operations.'
  sentences:
  - 'passage: 勞動部勞工保險局組織法 本局設置特種基金，辦理相關業務。'
  - 'passage: 技術士技能檢定作業及試場規則 術科測試應檢人操作機具設備應注意安全。'
  - 'passage: 家庭暴力被害人就業服務辦法 本辦法自發布日施行。'
- source_sentence: 'query: Who chairs the labor-management meetings?'
  sentences:
  - 'passage: 勞資會議實施辦法 勞資會議之主席，由勞資雙方代表各推派一人輪流擔任之。但必要時，得共同擔任之。'
  - 'passage: 勞工保險條例 同一種保險給付，不得因同一事故而重複請領。'
  - 'passage: 工會法施行細則 本法第九條第二項所稱同種類職業工會，指該職業工會會員所具有之職業技能、工作性質，未能與其他職業工會相區隔者。'
- source_sentence: 'query: What types of journal entry slips do labor unions use?'
  sentences:
  - 'passage: 勞動檢查法施行細則 本法第九條所稱專業訓練，指新進人員之職前訓練、現職人員之在職訓練及進修。'
  - 'passage: 工會財務處理準則 記帳憑證包括：

    一、收入傳票。

    二、支出傳票。

    三、轉帳傳票。'
  - 'passage: 國軍退除役官兵就業安置辦法 本辦法適用對象為本條例施行細則第二條之一所定之第一類、第二類退除役官兵。'
- source_sentence: 'query: Quỹ phúc lợi của nhân viên phải được gửi ở đâu?'
  sentences:
  - 'passage: 機械設備器具安全標準 衝壓機械應具有一行程一停止機構。'
  - 'passage: 職工福利金條例施行細則 職工褔利金應存入公營、民營銀行；但因特殊情形經主管官署核准者不在此限。'
  - 'passage: 機械設備器具安全標準 攜帶用空氣式研磨機，應設置調速機。但研磨機之公稱尺寸未滿六十五毫米者，不在此限。'
pipeline_tag: sentence-similarity
library_name: sentence-transformers
metrics:
- cosine_accuracy@1
- cosine_accuracy@3
- cosine_accuracy@5
- cosine_accuracy@10
- cosine_precision@1
- cosine_precision@3
- cosine_precision@5
- cosine_precision@10
- cosine_recall@1
- cosine_recall@3
- cosine_recall@5
- cosine_recall@10
- cosine_ndcg@10
- cosine_mrr@10
- cosine_map@100
model-index:
- name: SentenceTransformer based on intfloat/multilingual-e5-small
  results:
  - task:
      type: information-retrieval
      name: Information Retrieval
    dataset:
      name: valid
      type: valid
    metrics:
    - type: cosine_accuracy@1
      value: 0.7294520547945206
      name: Cosine Accuracy@1
    - type: cosine_accuracy@3
      value: 0.9143835616438356
      name: Cosine Accuracy@3
    - type: cosine_accuracy@5
      value: 0.9691780821917808
      name: Cosine Accuracy@5
    - type: cosine_accuracy@10
      value: 0.9897260273972602
      name: Cosine Accuracy@10
    - type: cosine_precision@1
      value: 0.7294520547945206
      name: Cosine Precision@1
    - type: cosine_precision@3
      value: 0.48744292237442916
      name: Cosine Precision@3
    - type: cosine_precision@5
      value: 0.34178082191780823
      name: Cosine Precision@5
    - type: cosine_precision@10
      value: 0.1907534246575342
      name: Cosine Precision@10
    - type: cosine_recall@1
      value: 0.3647260273972603
      name: Cosine Recall@1
    - type: cosine_recall@3
      value: 0.7311643835616438
      name: Cosine Recall@3
    - type: cosine_recall@5
      value: 0.8544520547945206
      name: Cosine Recall@5
    - type: cosine_recall@10
      value: 0.9537671232876712
      name: Cosine Recall@10
    - type: cosine_ndcg@10
      value: 0.81737877324876
      name: Cosine Ndcg@10
    - type: cosine_mrr@10
      value: 0.8257841378560556
      name: Cosine Mrr@10
    - type: cosine_map@100
      value: 0.7386099992582424
      name: Cosine Map@100
---

# SentenceTransformer based on intfloat/multilingual-e5-small

This is a [sentence-transformers](https://www.SBERT.net) model finetuned from [intfloat/multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small). It maps inputs to a 384-dimensional dense vector space and can be used for semantic textual similarity, semantic search, paraphrase mining, classification, clustering, and more.

## Model Details

### Model Description
- **Model Type:** Sentence Transformer
- **Base model:** [intfloat/multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small) <!-- at revision 614241f622f53c4eeff9890bdc4f31cfecc418b3 -->
- **Maximum Sequence Length:** 160 tokens
- **Output Dimensionality:** 384 dimensions
- **Similarity Function:** Cosine Similarity
- **Supported Modality:** Text
<!-- - **Training Dataset:** Unknown -->
<!-- - **Language:** Unknown -->
<!-- - **License:** Unknown -->

### Model Sources

- **Documentation:** [Sentence Transformers Documentation](https://sbert.net)
- **Repository:** [Sentence Transformers on GitHub](https://github.com/huggingface/sentence-transformers)
- **Hugging Face:** [Sentence Transformers on Hugging Face](https://huggingface.co/models?library=sentence-transformers)

### Full Model Architecture

```
SentenceTransformer(
  (0): Transformer({'transformer_task': 'feature-extraction', 'modality_config': {'text': {'method': 'forward', 'method_output_name': 'last_hidden_state'}}, 'module_output_name': 'token_embeddings', 'architecture': 'BertModel'})
  (1): Pooling({'embedding_dimension': 384, 'pooling_mode': 'mean', 'include_prompt': True})
  (2): Normalize({'module_input_name': 'sentence_embedding', 'module_output_name': 'sentence_embedding'})
)
```

## Usage

### Direct Usage (Sentence Transformers)

First install the Sentence Transformers library:

```bash
pip install -U sentence-transformers
```
Then you can load this model and run inference.
```python
from sentence_transformers import SentenceTransformer

# Download from the 🤗 Hub
model = SentenceTransformer("sentence_transformers_model_id")
# Run inference
queries = [
    'query: Quỹ phúc lợi của nhân viên phải được gửi ở đâu?',
]
documents = [
    'passage: 職工福利金條例施行細則 職工褔利金應存入公營、民營銀行；但因特殊情形經主管官署核准者不在此限。',
    'passage: 機械設備器具安全標準 衝壓機械應具有一行程一停止機構。',
    'passage: 機械設備器具安全標準 攜帶用空氣式研磨機，應設置調速機。但研磨機之公稱尺寸未滿六十五毫米者，不在此限。',
]
query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(documents)
print(query_embeddings.shape, document_embeddings.shape)
# [1, 384] [3, 384]

# Get the similarity scores for the embeddings
similarities = model.similarity(query_embeddings, document_embeddings)
print(similarities)
# tensor([[ 0.4397, -0.2421, -0.1596]])
```

<!--
### Downstream Usage (Sentence Transformers)

You can finetune this model on your own dataset.

<details><summary>Click to expand</summary>

</details>
-->

<!--
### Out-of-Scope Use

*List how the model may foreseeably be misused and address what users ought not to do with the model.*
-->

## Evaluation

### Metrics

#### Information Retrieval

* Dataset: `valid`
* Evaluated with [<code>InformationRetrievalEvaluator</code>](https://sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.InformationRetrievalEvaluator)

| Metric              | Value      |
|:--------------------|:-----------|
| cosine_accuracy@1   | 0.7295     |
| cosine_accuracy@3   | 0.9144     |
| cosine_accuracy@5   | 0.9692     |
| cosine_accuracy@10  | 0.9897     |
| cosine_precision@1  | 0.7295     |
| cosine_precision@3  | 0.4874     |
| cosine_precision@5  | 0.3418     |
| cosine_precision@10 | 0.1908     |
| cosine_recall@1     | 0.3647     |
| cosine_recall@3     | 0.7312     |
| cosine_recall@5     | 0.8545     |
| cosine_recall@10    | 0.9538     |
| **cosine_ndcg@10**  | **0.8174** |
| cosine_mrr@10       | 0.8258     |
| cosine_map@100      | 0.7386     |

<!--
## Bias, Risks and Limitations

*What are the known or foreseeable issues stemming from this model? You could also flag here known failure cases or weaknesses of the model.*
-->

<!--
### Recommendations

*What are recommendations with respect to the foreseeable issues? For example, filtering explicit content.*
-->

## Training Details

### Training Dataset

#### Unnamed Dataset

* Size: 4,458 training samples
* Columns: <code>anchor</code> and <code>positive</code>
* Approximate statistics based on the first 100 samples:
  |          | anchor                                                                             | positive                                                                            |
  |:---------|:-----------------------------------------------------------------------------------|:------------------------------------------------------------------------------------|
  | type     | string                                                                             | string                                                                              |
  | modality | text                                                                               | text                                                                                |
  | details  | <ul><li>min: 16 tokens</li><li>mean: 24.95 tokens</li><li>max: 36 tokens</li></ul> | <ul><li>min: 29 tokens</li><li>mean: 108.6 tokens</li><li>max: 160 tokens</li></ul> |
* Samples:
  | anchor                                                                                                           | positive                                                                                                                                                                                                                                                                                                                                                 |
  |:-----------------------------------------------------------------------------------------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
  | <code>query: Thoả ước lao động tập thể là gì và do ai ký kết?</code>                                             | <code>passage: Collective Agreement Act. Collective agreement referred to in the Act is a written agreement which is concluded by an employer or employer organization with legal person status and a labor union established in accordance with the Labor Union Act for the purpose of governing employment relations and other related matters.</code> |
  | <code>query: What is a collective agreement and who signs it?</code>                                             | <code>passage: Collective Agreement Act. Collective agreement referred to in the Act is a written agreement which is concluded by an employer or employer organization with legal person status and a labor union established in accordance with the Labor Union Act for the purpose of governing employment relations and other related matters.</code> |
  | <code>query: Thỏa ước lao động tập thể có hiệu lực không nếu nó trái với các quy định pháp luật bắt buộc?</code> | <code>passage: Collective Agreement Act. Stipulations in a collective agreement which contravene with the compulsory or prohibitive provisions of laws shall be null and void; except nullity and voidance are not implied in the provisions.</code>                                                                                                     |
* Loss: [<code>MultipleNegativesRankingLoss</code>](https://sbert.net/docs/package_reference/sentence_transformer/losses.html#multiplenegativesrankingloss) with these parameters:
  ```json
  {
      "scale": 20.0,
      "similarity_fct": "cos_sim",
      "gather_across_devices": false,
      "directions": [
          "query_to_doc"
      ],
      "partition_mode": "joint",
      "hardness_mode": null,
      "hardness_strength": 0.0
  }
  ```

### Training Hyperparameters
#### Non-Default Hyperparameters

- `per_device_train_batch_size`: 32
- `num_train_epochs`: 2
- `learning_rate`: 2e-05
- `warmup_steps`: 0.1
- `disable_tqdm`: True
- `load_best_model_at_end`: True
- `seed`: 13
- `use_cpu`: True
- `dataloader_pin_memory`: False
- `batch_sampler`: no_duplicates

#### All Hyperparameters
<details><summary>Click to expand</summary>

- `per_device_train_batch_size`: 32
- `num_train_epochs`: 2
- `max_steps`: -1
- `learning_rate`: 2e-05
- `lr_scheduler_type`: linear
- `lr_scheduler_kwargs`: None
- `warmup_steps`: 0.1
- `optim`: adamw_torch_fused
- `optim_args`: None
- `weight_decay`: 0.0
- `adam_beta1`: 0.9
- `adam_beta2`: 0.999
- `adam_epsilon`: 1e-08
- `optim_target_modules`: None
- `gradient_accumulation_steps`: 1
- `average_tokens_across_devices`: True
- `max_grad_norm`: 1.0
- `label_smoothing_factor`: 0.0
- `bf16`: False
- `fp16`: False
- `bf16_full_eval`: False
- `fp16_full_eval`: False
- `tf32`: None
- `activation_checkpointing`: False
- `activation_checkpointing_kwargs`: None
- `gradient_checkpointing`: False
- `gradient_checkpointing_kwargs`: None
- `torch_compile`: False
- `torch_compile_backend`: None
- `torch_compile_mode`: None
- `use_liger_kernel`: False
- `liger_kernel_config`: None
- `use_cache`: False
- `neftune_noise_alpha`: None
- `torch_empty_cache_steps`: None
- `auto_find_batch_size`: False
- `log_on_each_node`: True
- `logging_nan_inf_filter`: True
- `include_num_input_tokens_seen`: no
- `log_level`: passive
- `log_level_replica`: warning
- `disable_tqdm`: True
- `project`: huggingface
- `trackio_space_id`: None
- `trackio_bucket_id`: None
- `trackio_static_space_id`: None
- `per_device_eval_batch_size`: 8
- `prediction_loss_only`: True
- `eval_on_start`: False
- `eval_do_concat_batches`: True
- `eval_use_gather_object`: False
- `eval_accumulation_steps`: None
- `include_for_metrics`: []
- `batch_eval_metrics`: False
- `save_only_model`: False
- `save_on_each_node`: False
- `enable_jit_checkpoint`: False
- `push_to_hub`: False
- `hub_private_repo`: None
- `hub_model_id`: None
- `hub_strategy`: every_save
- `hub_always_push`: False
- `hub_revision`: None
- `load_best_model_at_end`: True
- `ignore_data_skip`: False
- `restore_callback_states_from_checkpoint`: False
- `full_determinism`: False
- `seed`: 13
- `data_seed`: None
- `use_cpu`: True
- `accelerator_config`: {'split_batches': False, 'dispatch_batches': None, 'even_batches': True, 'use_seedable_sampler': True, 'non_blocking': False, 'gradient_accumulation_kwargs': None}
- `parallelism_config`: None
- `dataloader_drop_last`: False
- `dataloader_num_workers`: 0
- `dataloader_pin_memory`: False
- `dataloader_persistent_workers`: False
- `dataloader_prefetch_factor`: None
- `dataloader_multiprocessing_context`: None
- `dataloader_in_order`: True
- `remove_unused_columns`: True
- `label_names`: None
- `train_sampling_strategy`: random
- `length_column_name`: length
- `ddp_find_unused_parameters`: None
- `ddp_bucket_cap_mb`: None
- `ddp_broadcast_buffers`: False
- `ddp_static_graph`: None
- `ddp_backend`: None
- `ddp_timeout`: 1800
- `fsdp`: None
- `fsdp_config`: None
- `deepspeed`: None
- `debug`: []
- `skip_memory_metrics`: True
- `do_predict`: False
- `resume_from_checkpoint`: None
- `local_rank`: -1
- `prompts`: None
- `batch_sampler`: no_duplicates
- `multi_dataset_batch_sampler`: proportional
- `router_mapping`: {}
- `learning_rate_mapping`: {}
- `warmup_ratio`: None

</details>

### Training Logs
| Epoch   | Step    | Training Loss | valid_cosine_ndcg@10 |
|:-------:|:-------:|:-------------:|:--------------------:|
| -1      | -1      | -             | 0.4756               |
| 0.0714  | 10      | 2.6155        | -                    |
| 0.1429  | 20      | 2.1345        | -                    |
| 0.2143  | 30      | 1.0867        | -                    |
| 0.2857  | 40      | 0.3825        | -                    |
| 0.3571  | 50      | 0.2050        | -                    |
| 0.4286  | 60      | 0.1535        | -                    |
| 0.5     | 70      | 0.2214        | -                    |
| 0.5714  | 80      | 0.1907        | -                    |
| 0.6429  | 90      | 0.1742        | -                    |
| 0.7143  | 100     | 0.1915        | -                    |
| 0.7857  | 110     | 0.1567        | -                    |
| 0.8571  | 120     | 0.1822        | -                    |
| 0.9286  | 130     | 0.1314        | -                    |
| 1.0     | 140     | 0.1214        | 0.8046               |
| 1.0714  | 150     | 0.0992        | -                    |
| 1.1429  | 160     | 0.1263        | -                    |
| 1.2143  | 170     | 0.1162        | -                    |
| 1.2857  | 180     | 0.1150        | -                    |
| 1.3571  | 190     | 0.1176        | -                    |
| 1.4286  | 200     | 0.1309        | -                    |
| 1.5     | 210     | 0.1282        | -                    |
| 1.5714  | 220     | 0.1215        | -                    |
| 1.6429  | 230     | 0.0900        | -                    |
| 1.7143  | 240     | 0.0675        | -                    |
| 1.7857  | 250     | 0.1211        | -                    |
| 1.8571  | 260     | 0.1053        | -                    |
| 1.9286  | 270     | 0.1306        | -                    |
| **2.0** | **280** | **0.071**     | **0.8174**           |

* The bold row denotes the saved checkpoint.

### Training Time
- **Training**: 1.1 hours
- **Evaluation**: 42.2 seconds
- **Total**: 1.2 hours

### Framework Versions
- Python: 3.12.0
- Sentence Transformers: 6.3.0
- Transformers: 5.27.1
- PyTorch: 2.16.0+cpu
- Accelerate: 1.16.0
- Datasets: 5.2.0
- Tokenizers: 0.23.3

## Additional Resources

- [Training and Finetuning Embedding Models with Sentence Transformers](https://huggingface.co/blog/train-sentence-transformers): the end-to-end guide for training or finetuning Sentence Transformer models.
- [Introduction to Matryoshka Embedding Models](https://huggingface.co/blog/matryoshka): variable-size embeddings that can be truncated with minimal quality loss.
- [Binary and Scalar Embedding Quantization for Significantly Faster & Cheaper Retrieval](https://huggingface.co/blog/embedding-quantization): post-training compression of embedding vectors.
- [Multimodal Embedding & Reranker Models with Sentence Transformers](https://huggingface.co/blog/multimodal-sentence-transformers): use text, image, audio, and video models through the same API.
- [Training and Finetuning Multimodal Embedding & Reranker Models with Sentence Transformers](https://huggingface.co/blog/train-multimodal-sentence-transformers): train multimodal embedding models, with a Visual Document Retrieval walkthrough.

## Citation

### BibTeX

#### Sentence Transformers
```bibtex
@inproceedings{reimers-2019-sentence-bert,
    title = "Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks",
    author = "Reimers, Nils and Gurevych, Iryna",
    booktitle = "Proceedings of the 2019 Conference on Empirical Methods in Natural Language Processing",
    month = "11",
    year = "2019",
    publisher = "Association for Computational Linguistics",
    url = "https://arxiv.org/abs/1908.10084",
}
```

#### MultipleNegativesRankingLoss
```bibtex
@misc{oord2019representationlearningcontrastivepredictive,
      title={Representation Learning with Contrastive Predictive Coding},
      author={Aaron van den Oord and Yazhe Li and Oriol Vinyals},
      year={2019},
      eprint={1807.03748},
      archivePrefix={arXiv},
      primaryClass={cs.LG},
      url={https://arxiv.org/abs/1807.03748},
}
```

<!--
## Glossary

*Clearly define terms in order to be accessible across audiences.*
-->

<!--
## Model Card Authors

*Lists the people who create the model card, providing recognition and accountability for the detailed work that goes into its construction.*
-->

<!--
## Model Card Contact

*Provides a way for people who have updates to the Model Card, suggestions, or questions, to contact the Model Card authors.*
-->