"""Persist repositories, analyses, and reports and link documentation.

Revision ID: 0002_data_integration
Revises: 0001_documentation
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "0002_data_integration"
down_revision = "0001_documentation"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "repositories",
        sa.Column("id", sa.String(200), nullable=False),
        sa.Column("owner", sa.String(200), nullable=False),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("url", sa.String(1000), nullable=False),
        sa.Column("default_branch", sa.String(200), nullable=False),
        sa.Column("visibility", sa.String(32), nullable=False),
        sa.Column("data", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("is_placeholder", sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("url", name="uq_repositories_url"),
    )
    op.create_table(
        "analyses",
        sa.Column("id", sa.String(200), nullable=False),
        sa.Column("repository_id", sa.String(200), nullable=False),
        sa.Column("commit_id", sa.String(200), nullable=False),
        sa.Column("analysis_status", sa.String(40), nullable=False),
        sa.Column("generated_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("b01_json", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("data", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("is_placeholder", sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["repository_id"], ["repositories.id"], ondelete="RESTRICT"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_analyses_repository_id", "analyses", ["repository_id"])
    op.create_table(
        "technical_reports",
        sa.Column("id", sa.String(200), nullable=False),
        sa.Column("repository_id", sa.String(200), nullable=False),
        sa.Column("analysis_id", sa.String(200), nullable=False),
        sa.Column("report_type", sa.String(64), nullable=False),
        sa.Column("status", sa.String(32), nullable=False),
        sa.Column("data", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("is_placeholder", sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["repository_id"], ["repositories.id"], ondelete="RESTRICT"),
        sa.ForeignKeyConstraint(["analysis_id"], ["analyses.id"], ondelete="RESTRICT"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_technical_reports_repository_id", "technical_reports", ["repository_id"])
    op.create_index("ix_technical_reports_analysis_id", "technical_reports", ["analysis_id"])

    # Preserve any documents created before repositories and source records existed.
    op.execute(
        """
        INSERT INTO repositories (id, owner, name, url, default_branch, visibility, data, is_placeholder)
        SELECT DISTINCT d.repository_id, 'legacy', d.repository_id,
               'legacy://' || d.repository_id, 'main', 'private',
               jsonb_build_object('id', d.repository_id, 'name', d.repository_id), true
        FROM technical_documents AS d
        ON CONFLICT (id) DO NOTHING
        """
    )
    op.execute(
        """
        INSERT INTO analyses (id, repository_id, commit_id, analysis_status, b01_json, data, is_placeholder)
        SELECT DISTINCT d.related_analysis_id, d.repository_id,
               COALESCE(d.latest_commit_sha, 'legacy'), 'unknown', '{}'::jsonb, '{}'::jsonb, true
        FROM technical_documents AS d
        WHERE d.related_analysis_id IS NOT NULL
        ON CONFLICT (id) DO NOTHING
        """
    )
    op.execute(
        """
        INSERT INTO analyses (id, repository_id, commit_id, analysis_status, b01_json, data, is_placeholder)
        SELECT DISTINCT 'legacy-document-reference-' || md5(d.repository_id), d.repository_id,
               COALESCE(d.latest_commit_sha, 'legacy'), 'unknown', '{}'::jsonb, '{}'::jsonb, true
        FROM technical_documents AS d
        WHERE d.related_report_id IS NOT NULL AND d.related_analysis_id IS NULL
        ON CONFLICT (id) DO NOTHING
        """
    )
    op.execute(
        """
        INSERT INTO technical_reports (id, repository_id, analysis_id, report_type, status, data, is_placeholder)
        SELECT DISTINCT d.related_report_id, d.repository_id,
               COALESCE(d.related_analysis_id, 'legacy-document-reference-' || md5(d.repository_id)),
               'comprehensive', 'archived', '{}'::jsonb, true
        FROM technical_documents AS d
        WHERE d.related_report_id IS NOT NULL
        ON CONFLICT (id) DO NOTHING
        """
    )

    op.add_column("technical_documents", sa.Column("source_key", sa.String(300), nullable=True))
    op.create_unique_constraint("uq_technical_documents_source_key", "technical_documents", ["source_key"])
    op.create_foreign_key(
        "fk_technical_documents_repository_id_repositories",
        "technical_documents",
        "repositories",
        ["repository_id"],
        ["id"],
        ondelete="RESTRICT",
    )
    op.create_foreign_key(
        "fk_technical_documents_related_analysis_id_analyses",
        "technical_documents",
        "analyses",
        ["related_analysis_id"],
        ["id"],
        ondelete="SET NULL",
    )
    op.create_foreign_key(
        "fk_technical_documents_related_report_id_technical_reports",
        "technical_documents",
        "technical_reports",
        ["related_report_id"],
        ["id"],
        ondelete="SET NULL",
    )


def downgrade() -> None:
    op.drop_constraint("fk_technical_documents_related_report_id_technical_reports", "technical_documents", type_="foreignkey")
    op.drop_constraint("fk_technical_documents_related_analysis_id_analyses", "technical_documents", type_="foreignkey")
    op.drop_constraint("fk_technical_documents_repository_id_repositories", "technical_documents", type_="foreignkey")
    op.drop_constraint("uq_technical_documents_source_key", "technical_documents", type_="unique")
    op.drop_column("technical_documents", "source_key")
    op.drop_index("ix_technical_reports_analysis_id", table_name="technical_reports")
    op.drop_index("ix_technical_reports_repository_id", table_name="technical_reports")
    op.drop_table("technical_reports")
    op.drop_index("ix_analyses_repository_id", table_name="analyses")
    op.drop_table("analyses")
    op.drop_table("repositories")
