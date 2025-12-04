
import React, { useState } from 'react';
import { ChevronDownIcon } from '@/components/Icons';

interface FAQItemProps {
    faq: { question: string; answer: string; };
    isOpen: boolean;
    onClick: () => void;
}

const faqData = [
    {
        question: "Pourquoi Rencontre Directe est-il payant ?",
        answer: "L'abonnement obligatoire est notre meilleur filtre. Il écarte 99% des faux profils, des curieux et des personnes peu sérieuses. Vous interagissez avec une communauté qui, comme vous, a investi pour une expérience de qualité."
    },
    {
        question: "Comment fonctionne le signalement d'un profil ?",
        answer: "Si vous rencontrez un comportement inapproprié ou un profil qui ne respecte pas nos règles, vous pouvez le signaler directement depuis sa carte d'annonce en cliquant sur l'icône d'avertissement. Notre équipe de modération examine chaque signalement 24/7 et prend les mesures nécessaires."
    },
    {
        question: "Les photos sont-elles vérifiées ?",
        answer: "Nous encourageons fortement la vérification de profil. Un badge 'Vérifié' sur un profil signifie que nous avons confirmé que les photos appartiennent bien à la personne. Cela ajoute une couche de sécurité essentielle pour des rencontres plus authentiques."
    },
    {
        question: "Que signifie 'Escorte' sur la plateforme ?",
        answer: "Sur Rencontre Directe, l'intention 'Escorte' désigne une compagnie rémunérée pour des événements sociaux, des sorties ou des soirées. Il s'agit d'un accord clair et consenti entre deux adultes. Nous prônons la transparence et le respect mutuel, et n'encourageons aucune activité illégale. Chaque utilisateur est responsable de ses interactions et du respect des lois en vigueur."
    },
    {
        question: "Puis-je annuler mon abonnement à tout moment ?",
        answer: "Oui. Vous pouvez annuler votre abonnement à tout moment depuis les paramètres de votre profil. Vous conserverez l'accès à vos avantages jusqu'à la fin de la période de facturation en cours."
    },
    {
        question: "La discrétion est-elle garantie ?",
        answer: "Absolument. Votre profil n'est visible que par les autres membres connectés. De plus, notre plan Illimité inclut un 'Mode Incognito' qui vous permet de naviguer de manière invisible et de n'être vu que par les profils que vous avez likés."
    },
    {
        question: "Quels sont les moyens de paiement acceptés ?",
        answer: "Nous acceptons les principales cartes de crédit (Visa, MasterCard, American Express) ainsi que PayPal. Toutes les transactions sont sécurisées par notre partenaire de paiement Stripe et les libellés sur votre relevé sont discrets."
    }
];

const FAQItem: React.FC<FAQItemProps> = ({ faq, isOpen, onClick }) => {
    return (
        <div 
            className={`group rounded-2xl border transition-all duration-300 overflow-hidden ${
                isOpen 
                ? 'bg-slate-900/80 border-red-500/30 shadow-lg shadow-red-900/10' 
                : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
            }`}
        >
            <button
                onClick={onClick}
                className="w-full flex justify-between items-center text-left p-6 focus:outline-none"
                aria-expanded={isOpen}
            >
                <h3 className={`text-lg font-semibold transition-colors pr-8 ${isOpen ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                    {faq.question}
                </h3>
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-300 ${
                    isOpen 
                    ? 'bg-red-500 border-red-500 rotate-180' 
                    : 'bg-slate-800 border-slate-700 group-hover:border-slate-600'
                }`}>
                    <ChevronDownIcon className={`w-5 h-5 transition-colors ${isOpen ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
                </div>
            </button>
            
            <div
                className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
            >
                <div className="overflow-hidden">
                    <div className="px-6 pb-6 pt-0 text-slate-400 leading-relaxed">
                        <div className="w-full h-px bg-slate-800/50 mb-4"></div>
                        {faq.answer}
                    </div>
                </div>
            </div>
        </div>
    );
};

const FAQSection: React.FC = () => {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const handleToggle = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <section id="faq" className="py-24 px-6 bg-slate-950 relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-full bg-gradient-to-b from-slate-900/0 via-slate-900/50 to-slate-900/0 opacity-30"></div>
                <div className="absolute bottom-0 right-0 w-[30%] h-[30%] bg-red-900/5 blur-[100px] rounded-full"></div>
            </div>

            <div className="container mx-auto max-w-3xl relative z-10">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Vos questions, nos réponses</h2>
                    <p className="text-slate-400">Tout ce que vous devez savoir pour commencer en toute sérénité.</p>
                </div>
                
                <div className="space-y-4">
                    {faqData.map((faq, index) => (
                        <FAQItem
                            key={index}
                            faq={faq}
                            isOpen={openIndex === index}
                            onClick={() => handleToggle(index)}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FAQSection;
