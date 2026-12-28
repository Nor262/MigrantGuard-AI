# Field extraction from contract and payslip text

Synthetic documents only (fields.py). No real contract or payslip was used, in training or in testing.
A field counts only when both its name and its exact value are right.

## wordings seen in training (500 documents)

| System | Language | Recall | Precision | F1 |
|---|---|---|---|---|
| keyword rules | vi | 85.0% | 100.0% | 91.9% |
| keyword rules | en | 89.1% | 100.0% | 94.2% |
| keyword rules | id | 86.3% | 100.0% | 92.7% |
| keyword rules | tl | 87.6% | 100.0% | 93.4% |
| keyword rules | zh | 100.0% | 100.0% | 100.0% |
| keyword rules | all | 89.6% | 100.0% | 94.5% |
| trained model | vi | 99.8% | 99.6% | 99.7% |
| trained model | en | 100.0% | 100.0% | 100.0% |
| trained model | id | 99.8% | 99.8% | 99.8% |
| trained model | tl | 99.8% | 99.8% | 99.8% |
| trained model | zh | 100.0% | 100.0% | 100.0% |
| trained model | all | 99.9% | 99.8% | 99.9% |

## wordings never seen (500 documents)

| System | Language | Recall | Precision | F1 |
|---|---|---|---|---|
| keyword rules | vi | 0.0% | 0.0% | 0.0% |
| keyword rules | en | 0.0% | 0.0% | 0.0% |
| keyword rules | id | 0.0% | 0.0% | 0.0% |
| keyword rules | tl | 0.0% | 0.0% | 0.0% |
| keyword rules | zh | 0.0% | 0.0% | 0.0% |
| keyword rules | all | 0.0% | 0.0% | 0.0% |
| trained model | vi | 83.7% | 82.7% | 83.2% |
| trained model | en | 87.4% | 86.7% | 87.1% |
| trained model | id | 83.3% | 82.2% | 82.8% |
| trained model | tl | 63.7% | 63.1% | 63.4% |
| trained model | zh | 89.7% | 89.7% | 89.7% |
| trained model | all | 81.8% | 81.0% | 81.4% |
