def reference_generator_agent(pub: dict) -> dict:
    authors = pub.get("authors") or "Unknown Authors"
    title = pub.get("title") or "Untitled"
    year = pub.get("year") or "n.d."
    journal = pub.get("journal") or "Unknown Journal"
    doi = pub.get("doi") or ""
    doi_str = f" doi:{doi}" if doi else ""

    author_list = [a.strip() for a in authors.split(",")]

    ieee_authors = ", ".join(author_list[:3])
    if len(author_list) > 3:
        ieee_authors += " et al."
    ieee = f'{ieee_authors}, "{title}," {journal}, {year}.{doi_str}'

    def apa_name(name):
        parts = name.strip().split()
        if len(parts) >= 2:
            return f"{parts[-1]}, {'. '.join(p[0] for p in parts[:-1])}."
        return name
    apa_authors = ", ".join(apa_name(a) for a in author_list[:6])
    if len(author_list) > 6:
        apa_authors += ", ... " + apa_name(author_list[-1])
    apa = f"{apa_authors} ({year}). {title}. {journal}.{doi_str}"

    mla_first = author_list[0] if author_list else "Unknown"
    mla_rest = ", ".join(author_list[1:]) if len(author_list) > 1 else ""
    mla_authors = f"{mla_first}, and {mla_rest}" if mla_rest else mla_first
    mla = f'{mla_authors}. "{title}." {journal}, {year}.{doi_str}'

    chicago = f'{authors}. "{title}." {journal} ({year}).{doi_str}'

    key = f"{author_list[0].split()[-1].lower()}{year}"
    bibtex = f"""@article{{{key},
  author  = {{{authors}}},
  title   = {{{title}}},
  journal = {{{journal}}},
  year    = {{{year}}},{"" if not doi else f"{chr(10)}  doi     = {{{doi}}},"}
}}"""

    return {"ieee": ieee, "apa": apa, "mla": mla, "chicago": chicago, "bibtex": bibtex}
