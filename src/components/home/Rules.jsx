export default function Rules() {
    return (
        <div className="grid gap-5">
            <p>
                Deux cartes ont toujours{" "}
                <strong>un symbole en commun, et un seul</strong>. Il peut être
                plus gros, plus petit ou à l&apos;envers. Touche-le, sur
                l&apos;une ou l&apos;autre carte.
            </p>
            <div>
                <h3 className="display mb-2 text-2xl">Au Rush</h3>
                <ul className="grid list-disc gap-1.5 pl-5">
                    <li>
                        Une bonne réponse rend du temps, une erreur coûte 3
                        secondes.
                    </li>
                    <li>
                        Toutes les 5 bonnes réponses d&apos;affilée, ton
                        multiplicateur de points monte, jusqu&apos;à ×4.
                    </li>
                    <li>
                        Toutes les 6 cartes, un nouveau palier change les
                        règles : rotation, noir et blanc, 12 symboles…
                    </li>
                    <li>
                        🔍 La loupe ne garde que trois symboles. ❄️ Le gel
                        arrête le temps 6 secondes. Tu regagnes un joker toutes
                        les 8 bonnes réponses d&apos;affilée.
                    </li>
                </ul>
            </div>
            <div>
                <h3 className="display mb-2 text-2xl">Défier un ami</h3>
                <p>
                    Après un Rush ou un Sprint, envoie le lien du défi : ton ami
                    joue exactement les mêmes cartes et voit le score à battre.
                </p>
            </div>
        </div>
    );
}
