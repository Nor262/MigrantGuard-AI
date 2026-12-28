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
| trained model | vi | 74.0% | 58.3% | 65.2% |
| trained model | en | 74.4% | 57.8% | 65.1% |
| trained model | id | 80.2% | 67.4% | 73.3% |
| trained model | tl | 77.6% | 64.2% | 70.2% |
| trained model | zh | 78.2% | 63.8% | 70.3% |
| trained model | all | 76.9% | 62.3% | 68.8% |

## wordings never seen (500 documents)

| System | Language | Recall | Precision | F1 |
|---|---|---|---|---|
| keyword rules | vi | 0.0% | 0.0% | 0.0% |
| keyword rules | en | 0.0% | 0.0% | 0.0% |
| keyword rules | id | 0.0% | 0.0% | 0.0% |
| keyword rules | tl | 0.0% | 0.0% | 0.0% |
| keyword rules | zh | 0.0% | 0.0% | 0.0% |
| keyword rules | all | 0.0% | 0.0% | 0.0% |
| trained model | vi | 64.5% | 49.6% | 56.1% |
| trained model | en | 68.5% | 55.3% | 61.2% |
| trained model | id | 64.1% | 49.2% | 55.6% |
| trained model | tl | 62.3% | 49.8% | 55.4% |
| trained model | zh | 63.4% | 48.4% | 54.9% |
| trained model | all | 64.6% | 50.5% | 56.7% |
