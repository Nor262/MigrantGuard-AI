"""Uploads the training data and the tuned model to private Hugging Face repositories.

    .venv\\Scripts\\hf.exe auth login     # once; paste a "write" token there, not into chat
    .venv\\Scripts\\python push_hf.py
"""
from huggingface_hub import HfApi

from common import ROOT, TUNED, TUNED_Q

PRIVATE_NAME = "migrantguard-twlabour"
# Never upload environments, logs of requests, or anything that could hold a key.
IGNORE = [".venv/**", "**/__pycache__/**", "**/.env*", ".env*", "artifacts/**", "logs/**", "data/external/**"]


def main():
    api = HfApi()
    user = api.whoami()["name"]
    for kind, name, folder, ignore in (
        ("dataset", f"{PRIVATE_NAME}-data", ROOT, IGNORE),
        ("model", f"{PRIVATE_NAME}-e5", TUNED, ["**/.env*"]),
        ("model", f"{PRIVATE_NAME}-e5-questions", TUNED_Q, ["**/.env*"]),
        ("model", f"{PRIVATE_NAME}-fields", ROOT / "artifacts/fields-small", ["**/.env*"]),
    ):
        repo = f"{user}/{name}"
        api.create_repo(repo, repo_type=kind, private=True, exist_ok=True)
        # A repository that already existed as public must not receive the files.
        if not api.repo_info(repo, repo_type=kind).private:
            raise SystemExit(f"{repo} is public; make it private first")
        api.upload_folder(repo_id=repo, repo_type=kind, folder_path=folder, ignore_patterns=ignore)
        print(f"uploaded {kind}: https://huggingface.co/{'datasets/' if kind == 'dataset' else ''}{repo}")


if __name__ == "__main__":
    main()
