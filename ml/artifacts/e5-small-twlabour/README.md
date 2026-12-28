---
tags:
- sentence-transformers
- sentence-similarity
- feature-extraction
- dense
- generated_from_trainer
- dataset_size:3523
- loss:MultipleNegativesRankingLoss
base_model: intfloat/multilingual-e5-small
widget:
- source_sentence: 'query: The Rules herein shall be effective upon promulgation.'
  sentences:
  - 'passage: 勞動部專業獎章頒給辦法 本辦法自發布日施行。'
  - 'passage: 技術士技能檢定及發證辦法 本辦法自發布日施行。'
  - 'passage: 勞工職業災害保險實績費率計算及調整辦法 本辦法自中華民國一百十一年五月一日施行。'
- source_sentence: 'query: These Standards shall be enforced as of May 1, 2022.'
  sentences:
  - 'passage: 職業災害勞工醫療期間退保繼續參加勞工保險辦法 本辦法自中華民國一百十一年五月一日施行。'
  - 'passage: 勞動部勞動力發展署組織法 本署置主任秘書，職務列簡任第十一職等。'
  - 'passage: 勞工職業災害保險失能給付標準 本標準自中華民國一百十一年五月一日施行。'
- source_sentence: 'query: The Regulations shall be enforced as of the date of promulgation.'
  sentences:
  - 'passage: 勞工職業災害保險未繳還之保險給付扣減辦法 本辦法自中華民國一百十一年五月一日施行。'
  - 'passage: 外國專業人才延攬及僱用法第十一條規定外國人申請許可及管理辦法 本辦法自中華民國一百十五年一月一日施行。'
  - 'passage: 性別平等工作法律扶助辦法 本辦法自發布日施行。'
- source_sentence: 'query: These regulations shall take effect on the date of promulgation.'
  sentences:
  - 'passage: 勞工保險基金管理及運用辦法 本辦法自發布日施行。'
  - 'passage: 職業安全衛生法 本法施行日期，由行政院定之。'
  - 'passage: 就業保險延長失業給付實施辦法 本辦法自發布日施行。'
- source_sentence: 'query: These regulations shall take effect from the day of promulgation.'
  sentences:
  - 'passage: 勞工退休準備金資料提供金融機構處理辦法 本辦法自發布日施行。'
  - 'passage: 家庭暴力被害人就業服務辦法 本辦法自發布日施行。'
  - 'passage: 勞工退休準備金提撥及管理辦法 本辦法自發布日施行。'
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
      value: 0.9688473520249221
      name: Cosine Accuracy@1
    - type: cosine_accuracy@3
      value: 1.0
      name: Cosine Accuracy@3
    - type: cosine_accuracy@5
      value: 1.0
      name: Cosine Accuracy@5
    - type: cosine_accuracy@10
      value: 1.0
      name: Cosine Accuracy@10
    - type: cosine_precision@1
      value: 0.9688473520249221
      name: Cosine Precision@1
    - type: cosine_precision@3
      value: 0.3333333333333333
      name: Cosine Precision@3
    - type: cosine_precision@5
      value: 0.19999999999999996
      name: Cosine Precision@5
    - type: cosine_precision@10
      value: 0.09999999999999998
      name: Cosine Precision@10
    - type: cosine_recall@1
      value: 0.9688473520249221
      name: Cosine Recall@1
    - type: cosine_recall@3
      value: 1.0
      name: Cosine Recall@3
    - type: cosine_recall@5
      value: 1.0
      name: Cosine Recall@5
    - type: cosine_recall@10
      value: 1.0
      name: Cosine Recall@10
    - type: cosine_ndcg@10
      value: 0.9880946036826889
      name: Cosine Ndcg@10
    - type: cosine_mrr@10
      value: 0.9839044652128766
      name: Cosine Mrr@10
    - type: cosine_map@100
      value: 0.9839044652128763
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
    'query: These regulations shall take effect from the day of promulgation.',
]
documents = [
    'passage: 勞工退休準備金提撥及管理辦法 本辦法自發布日施行。',
    'passage: 家庭暴力被害人就業服務辦法 本辦法自發布日施行。',
    'passage: 勞工退休準備金資料提供金融機構處理辦法 本辦法自發布日施行。',
]
query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(documents)
print(query_embeddings.shape, document_embeddings.shape)
# [1, 384] [3, 384]

# Get the similarity scores for the embeddings
similarities = model.similarity(query_embeddings, document_embeddings)
print(similarities)
# tensor([[0.7151, 0.7474, 0.7153]])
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
| cosine_accuracy@1   | 0.9688     |
| cosine_accuracy@3   | 1.0        |
| cosine_accuracy@5   | 1.0        |
| cosine_accuracy@10  | 1.0        |
| cosine_precision@1  | 0.9688     |
| cosine_precision@3  | 0.3333     |
| cosine_precision@5  | 0.2        |
| cosine_precision@10 | 0.1        |
| cosine_recall@1     | 0.9688     |
| cosine_recall@3     | 1.0        |
| cosine_recall@5     | 1.0        |
| cosine_recall@10    | 1.0        |
| **cosine_ndcg@10**  | **0.9881** |
| cosine_mrr@10       | 0.9839     |
| cosine_map@100      | 0.9839     |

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

* Size: 3,523 training samples
* Columns: <code>anchor</code> and <code>positive</code>
* Approximate statistics based on the first 100 samples:
  |          | anchor                                                                              | positive                                                                            |
  |:---------|:------------------------------------------------------------------------------------|:------------------------------------------------------------------------------------|
  | type     | string                                                                              | string                                                                              |
  | modality | text                                                                                | text                                                                                |
  | details  | <ul><li>min: 21 tokens</li><li>mean: 105.6 tokens</li><li>max: 160 tokens</li></ul> | <ul><li>min: 19 tokens</li><li>mean: 91.73 tokens</li><li>max: 160 tokens</li></ul> |
* Samples:
  | anchor                                                                                                                                                                                                                                                                                                                       | positive                                                                                |
  |:-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------|
  | <code>query: The Collective Agreement Act (here-in-after referred to as the Act) is enacted to regulate collective bargaining procedures and effects of collective agreement, stabilize employment relations, promote labor-management harmony, and protect rights and interests for the labor and the management.</code>    | <code>passage: 團體協約法 為規範團體協約之協商程序及其效力，穩定勞動關係，促進勞資和諧，保障勞資權益，特制定本法。</code>                |
  | <code>query: Collective agreement referred to in the Act is a written agreement which is concluded by an employer or employer organization with legal person status and a labor union established in accordance with the Labor Union Act for the purpose of governing employment relations and other related matters.</code> | <code>passage: 團體協約法 本法所稱團體協約，指雇主或有法人資格之雇主團體，與依工會法成立之工會，以約定勞動關係及相關事項為目的所簽訂之書面契約。</code> |
  | <code>query: Stipulations in a collective agreement which contravene with the compulsory or prohibitive provisions of laws shall be null and void; except nullity and voidance are not implied in the provisions.</code>                                                                                                     | <code>passage: 團體協約法 團體協約違反法律強制或禁止之規定者，無效。但其規定並不以之為無效者，不在此限。</code>                     |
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
- `learning_rate`: 2e-05
- `warmup_steps`: 0.1
- `disable_tqdm`: True
- `load_best_model_at_end`: True
- `seed`: 13
- `use_cpu`: True
- `dataloader_pin_memory`: False

#### All Hyperparameters
<details><summary>Click to expand</summary>

- `per_device_train_batch_size`: 32
- `num_train_epochs`: 3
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
- `batch_sampler`: batch_sampler
- `multi_dataset_batch_sampler`: proportional
- `router_mapping`: {}
- `learning_rate_mapping`: {}
- `warmup_ratio`: None

</details>

### Training Logs
| Epoch   | Step    | Training Loss | valid_cosine_ndcg@10 |
|:-------:|:-------:|:-------------:|:--------------------:|
| -1      | -1      | -             | 0.7509               |
| 0.0901  | 10      | 2.4881        | -                    |
| 0.1802  | 20      | 1.9042        | -                    |
| 0.2703  | 30      | 0.6716        | -                    |
| 0.3604  | 40      | 0.0507        | -                    |
| 0.4505  | 50      | 0.0211        | -                    |
| 0.5405  | 60      | 0.0480        | -                    |
| 0.6306  | 70      | 0.0838        | -                    |
| 0.7207  | 80      | 0.0185        | -                    |
| 0.8108  | 90      | 0.0310        | -                    |
| 0.9009  | 100     | 0.0665        | -                    |
| 0.9910  | 110     | 0.0103        | -                    |
| 1.0     | 111     | -             | 0.9843               |
| 1.0811  | 120     | 0.0140        | -                    |
| 1.1712  | 130     | 0.0461        | -                    |
| 1.2613  | 140     | 0.0096        | -                    |
| 1.3514  | 150     | 0.0191        | -                    |
| 1.4414  | 160     | 0.0173        | -                    |
| 1.5315  | 170     | 0.0107        | -                    |
| 1.6216  | 180     | 0.0369        | -                    |
| 1.7117  | 190     | 0.0130        | -                    |
| 1.8018  | 200     | 0.0053        | -                    |
| 1.8919  | 210     | 0.0113        | -                    |
| 1.9820  | 220     | 0.0314        | -                    |
| 2.0     | 222     | -             | 0.9877               |
| 2.0721  | 230     | 0.0074        | -                    |
| 2.1622  | 240     | 0.0124        | -                    |
| 2.2523  | 250     | 0.0060        | -                    |
| 2.3423  | 260     | 0.0059        | -                    |
| 2.4324  | 270     | 0.0097        | -                    |
| 2.5225  | 280     | 0.0046        | -                    |
| 2.6126  | 290     | 0.0214        | -                    |
| 2.7027  | 300     | 0.0064        | -                    |
| 2.7928  | 310     | 0.0128        | -                    |
| 2.8829  | 320     | 0.0268        | -                    |
| 2.9730  | 330     | 0.0136        | -                    |
| **3.0** | **333** | **-**         | **0.9881**           |

* The bold row denotes the saved checkpoint.

### Training Time
- **Training**: 1.2 hours
- **Evaluation**: 38.6 seconds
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