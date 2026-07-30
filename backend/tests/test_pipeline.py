import asyncio
import os
import shutil
import tempfile
import unittest

from app.database import reset_storage_for_tests, publications_col, sessions_col, recommendations_col
from app.agents.supervisor import supervisor_agent


class PipelineTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.mkdtemp(prefix="researchconnect-", dir=".")
        os.environ["RESEARCHCONNECT_DATA_DIR"] = self.temp_dir
        reset_storage_for_tests()

        from app.agents.semantic_agent import index_publication

        res1 = publications_col().insert_one({
            "title": "Transformer-Based Medical Image Classification for Lung Cancer Detection",
            "authors": "A. Smith, B. Chen",
            "year": 2023,
            "journal": "IEEE Transactions on Medical Imaging",
            "abstract": "This paper proposes a transformer-based model for medical image classification in lung cancer detection.",
            "doi": "10.1000/abc123",
            "scholar_link": "https://scholar.google.com/scholar?q=transformer+medical+image",
            "citation_count": 120,
            "is_approved": True,
            "chroma_id": "pub_test_1"
        })
        index_publication("pub_test_1", "Transformer-Based Medical Image Classification for Lung Cancer Detection", {"pub_id": str(res1.inserted_id), "title": "Transformer-Based Medical Image Classification for Lung Cancer Detection", "year": 2023})

        res2 = publications_col().insert_one({
            "title": "Graph Neural Networks for Biomedical Knowledge Discovery",
            "authors": "C. Rao, D. Patel",
            "year": 2022,
            "journal": "Nature Machine Intelligence",
            "abstract": "Graph neural networks are used to discover biomedical patterns in clinical data.",
            "doi": "10.1000/def456",
            "scholar_link": "https://scholar.google.com/scholar?q=graph+neural+networks+biomedical",
            "citation_count": 90,
            "is_approved": True,
            "chroma_id": "pub_test_2"
        })
        index_publication("pub_test_2", "Graph Neural Networks for Biomedical Knowledge Discovery", {"pub_id": str(res2.inserted_id), "title": "Graph Neural Networks for Biomedical Knowledge Discovery", "year": 2022})


    def tearDown(self):
        shutil.rmtree(self.temp_dir, ignore_errors=True)
        os.environ.pop("RESEARCHCONNECT_DATA_DIR", None)
        reset_storage_for_tests()

    def test_supervisor_returns_real_recommendations(self):
        result = asyncio.run(supervisor_agent(
            "This paper studies transformer-based medical image classification for lung cancer detection using deep learning.",
            "user-123"
        ))

        self.assertIn("recommendations", result)
        self.assertTrue(result["recommendations"], "Expected at least one recommendation")
        self.assertFalse(any(rec.get("is_ai_suggestion") for rec in result["recommendations"]))

        first = result["recommendations"][0]
        self.assertIn("title", first)
        self.assertIn("similarity_score", first)
        self.assertIn("explanation", first)

        self.assertEqual(sessions_col().count_documents({}), 1)
        self.assertGreaterEqual(recommendations_col().count_documents({}), 1)


if __name__ == "__main__":
    unittest.main()
