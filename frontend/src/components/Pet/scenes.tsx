import type { PetLook } from "../../lib/petLook";

const Sky = ({ color }: { color: string }) => <rect x="-4" y="-88" width="288" height="512" fill={color} />;
const Floor = ({ color, y = 195 }: { color: string; y?: number }) => <rect x="-4" y={y} width="288" height={424 - y} fill={color} />;

const Cloud = ({ x, y }: { x: number; y: number }) => (
    <path transform={`translate(${x} ${y})`} fill="#fff" d="M0 12a10 10 0 0 1 10-10 14 14 0 0 1 26-2 11 11 0 0 1 8 22H6A10 10 0 0 1 0 12z" />
);

const Flower = ({ x, y, color }: { x: number; y: number; color: string }) => (
    <g transform={`translate(${x} ${y})`}>
        <path d="M0 0v16" stroke="#4aa564" strokeWidth="3" />
        {[0, 90, 180, 270].map((a) => (
            <circle key={a} cx="0" cy="-5" r="5" fill={color} transform={`rotate(${a})`} />
        ))}
        <circle r="3.5" fill="#ffd98a" />
    </g>
);

const SCENES: Record<Exclude<PetLook["scene"], "none">, React.ReactNode> = {
    garden: (
        <>
            <Sky color="#cdeefa" />
            <Cloud x={42} y={40} />
            <Cloud x={190} y={66} />
            {Array.from({ length: 13 }, (_, i) => (
                <path key={i} d={`M${i * 24 - 8} 200v-46l8-9 8 9v46z`} fill="#fff4e0" />
            ))}
            <rect x="-4" y="165" width="288" height="8" fill="#fff4e0" />
            <Floor color="#b5e3a1" />
            <Flower x={50} y={208} color="#f7a8c4" />
            <Flower x={232} y={216} color="#fff" />
            <Flower x={212} y={236} color="#c9b6f2" />
        </>
    ),
    living: (
        <>
            <Sky color="#fbe6cf" />
            <rect x="46" y="54" width="54" height="44" rx="4" fill="#fff" stroke="#c48a5a" strokeWidth="5" />
            <path d="M50 94l16-20 12 13 8-8 11 15z" fill="#a9d9a0" />
            <g fill="#e99a86">
                <rect x="36" y="140" width="208" height="56" rx="22" />
                <rect x="24" y="162" width="36" height="44" rx="14" />
                <rect x="220" y="162" width="36" height="44" rx="14" />
            </g>
            <Floor color="#e3bd92" y={200} />
            <ellipse cx="140" cy="232" rx="100" ry="18" fill="#fff4e0" />
        </>
    ),
    bedroom: (
        <>
            <Sky color="#ddd3f4" />
            <rect x="180" y="44" width="58" height="62" rx="6" fill="#4b4a80" stroke="#fff" strokeWidth="5" />
            <path d="M218 58a13 13 0 1 0 8 22 15 15 0 0 1-8-22z" fill="#ffe7a3" />
            <circle cx="195" cy="62" r="2" fill="#fff" />
            <circle cx="200" cy="90" r="1.5" fill="#fff" />
            <rect x="30" y="118" width="18" height="90" rx="8" fill="#b98a5e" />
            <rect x="38" y="160" width="220" height="42" rx="12" fill="#f7a8c4" />
            <rect x="48" y="144" width="54" height="26" rx="13" fill="#fff" />
            <Floor color="#d9b48c" y={200} />
        </>
    ),
    beach: (
        <>
            <Sky color="#bfe9f7" />
            <circle cx="222" cy="58" r="22" fill="#ffd98a" />
            <Cloud x={46} y={52} />
            <rect x="-4" y="152" width="288" height="50" fill="#72c6dc" />
            <path d="M20 168q10-6 20 0t20 0M204 182q10-6 20 0t20 0" stroke="#fff" strokeWidth="3" fill="none" />
            <Floor color="#f8dfa8" />
            <path d="M54 224l8-18 8 18-17-11h18z" fill="#f4956b" />
        </>
    ),
};

export const Scene = ({ id }: { id: PetLook["scene"] }) => (id === "none" ? null : SCENES[id]);
