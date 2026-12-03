import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { RushBadge } from '../../components/common/Badge';
import { useShopData } from '../../lib/useShopData';

const CATEGORY_TO_SCALE: Record<string, string> = {
  CHIBI_01: 'SCALE_01',
  CHIBI_02: 'SCALE_02',
  FORM: 'FORM',
  ACCOUNT: 'ACCOUNT',
};

export const ServicesList: React.FC = () => {
  const { services, rates } = useShopData();

  const activeServices = services.filter((s) => s.active);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {activeServices.map((srv) => {
          const matchingScale = CATEGORY_TO_SCALE[srv.category];
          const matchingRate = matchingScale
            ? rates.find((r) => r.scaleCode === matchingScale)
            : undefined;
          const displayStartingPrice = matchingRate ? matchingRate.personalPrice : srv.startingPrice;
          const isScale01 = srv.category === 'CHIBI_01';
          const washiColor: 'pink' | 'blue' | 'yellow' = isScale01
            ? 'pink'
            : srv.category === 'CHIBI_02'
            ? 'blue'
            : 'yellow';

          return (
            <Card
              key={srv.id}
              showWashi={true}
              washiColor={washiColor}
              cornerSticker={isScale01 ? 'heart' : 'sparkle'}
              className="border-2 border-pastel-pink-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-xs font-cute font-bold px-3 py-0.5 rounded-full bg-pastel-pink-100 text-pastel-pink-700 border border-pastel-pink-200">
                    {srv.scaleName || srv.category}
                  </span>
                  {srv.isRushAllowed && <RushBadge />}
                </div>

                <h3 className="font-heading font-extrabold text-2xl text-pastel-text-main mb-2">
                  {srv.title}
                </h3>

                <p className="font-body text-xs md:text-sm text-pastel-text-muted mb-4 leading-relaxed">
                  {srv.fullDesc}
                </p>

                <div className="bg-pastel-pink-50/60 p-4 rounded-2xl border border-pastel-pink-200/70 mb-5">
                  <span className="text-xs font-cute font-bold text-pastel-text-muted block mb-2">
                    จุดเด่นและสิ่งที่รวมในบริการ:
                  </span>
                  <ul className="space-y-1.5 text-xs md:text-sm font-body text-pastel-text-main leading-relaxed">
                    {srv.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-center gap-2">
                        <span className="text-pastel-pink-600 font-bold" aria-hidden="true">🌸</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-pastel-pink-100 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-cute text-pastel-text-muted block">
                    ราคาเริ่มต้นโดยประมาณ
                  </span>
                  <span className="font-heading font-extrabold text-2xl text-pastel-pink-600">
                    {displayStartingPrice.toLocaleString()} <span className="text-xs font-cute">฿</span>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link to="/rates">
                    <Button variant="pink" size="sm">
                      ดูเรทราคาเต็ม
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
