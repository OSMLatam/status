import useServices from './hooks/useServices';
import type { NextPage } from 'next'
import Service from './types/Service';
import ServiceItem from './components/service';
import IncidentsSection from '../incidents';
import useSystemStatus from './hooks/useSystemStatus';
import { Status } from '../utils/constants';


const ServicesSection: NextPage = () => {
    const [data, isServicesLoading] = useServices();
    const { systemStatus, isLoading, lastCheckedAt, lastRunAt } = useSystemStatus();

    const formatUTC = (iso: string | undefined) => {
        if (!iso) return "";
        return new Date(iso).toISOString().replace("T", " ").slice(0, 19);
    };

    // Mostrar cuándo corrió de verdad la última revisión (logs) y avisar si está vieja. AC3, 25-dic-2026.
    const displayLastUpdated = lastRunAt || (lastCheckedAt ? formatUTC(lastCheckedAt) : systemStatus?.datetime);
    const horasSinRevisar = lastRunAt ? (Date.now() - new Date(lastRunAt.replace(" ", "T") + ":00Z").getTime()) / 3600000 : 0;
    const LIMITE_HORAS = 12;
    const textoAntiguedad = horasSinRevisar >= 48 ? `${Math.floor(horasSinRevisar / 24)} días` : `${Math.floor(horasSinRevisar)} horas`;

    const Icon = () => {
        if (systemStatus?.status === Status.OPERATIONAL) {
            return <svg className="h-6 w-6 flex-none fill-sky-100 stroke-green-500 stroke-2">
                            <circle cx="12" cy="12" r="11" />
                            <path d="m8 13 2.165 2.165a1 1 0 0 0 1.521-.126L16 9" fill="none" />
                        </svg>
        } else if(systemStatus?.status === Status.PARTIAL_OUTAGE) {
            return <svg  className="h-8 w-8 flex-none" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="orange">
                        <path d="M256 48C141.31 48 48 141.31 48 256s93.31 208 208 208 208-93.31 208-208S370.69 48 256 48zm0 319.91a20 20 0 1 1 20-20 20 20 0 0 1-20 20zm21.72-201.15-5.74 122a16 16 0 0 1-32 0l-5.74-121.94v-.05a21.74 21.74 0 1 1 43.44 0z"></path>
                    </svg>
        } else if(systemStatus?.status === Status.OUTAGE) {
            return <svg className="h-8 w-8 flex-none" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="red">
                        <path d="M256 48C141.31 48 48 141.31 48 256s93.31 208 208 208 208-93.31 208-208S370.69 48 256 48zm0 319.91a20 20 0 1 1 20-20 20 20 0 0 1-20 20zm21.72-201.15-5.74 122a16 16 0 0 1-32 0l-5.74-121.94v-.05a21.74 21.74 0 1 1 43.44 0z"></path>
                    </svg>
        } else {
            return <svg className="h-6 w-6 flex-none fill-sky-100 stroke-green-500 stroke-2">
                            <circle cx="12" cy="12" r="11" />
                            <path d="m8 13 2.165 2.165a1 1 0 0 0 1.521-.126L16 9" fill="none" />
                        </svg>
        }
    }

    return (
        <div className='mt-10'>
            <div className="mx-px md:ml-80 md:mr-80 bg-white dark:bg-slate-800 rounded-xl card">
                <div className="w-full flex justify-between pt-2 pl-6 pr-6 pb-2">
                    <div className='flex items-center sm:text-xl text-xs font-semibold leading-7'>
                        <Icon />
                        <p className="ml-3 text-gray-900">{systemStatus?.title}</p>                        
                    </div>
                    <div>
                        <p className="text-xs text-gray-400">Last check / Última revisión</p>
                        <p className="text-xs text-gray-400 text-end ">{displayLastUpdated} UTC</p>
                    </div>
                </div>
            </div>
            {horasSinRevisar > LIMITE_HORAS && (
                <div className="mx-px mt-4 md:ml-80 md:mr-80 rounded-xl p-4 bg-yellow-100 border border-yellow-400 text-yellow-900 text-sm">
                    <p className="font-semibold">Estado no actualizado desde {lastRunAt} UTC (hace {textoAntiguedad}).</p>
                    <p>Las revisiones automáticas están detenidas: lo que se ve abajo puede no ser el estado actual. / Status not updated since {lastRunAt} UTC: automatic checks are stopped.</p>
                </div>
            )}
            <div className="mx-px mt-10 md:ml-60 md:mr-60">
                <div className="card-body">
                    {
                        isServicesLoading ? (
                            <p>Loading...</p>
                        ) : (
                            <ul>
                                {
                                    (data as Service[]).map(service => (
                                        <ServiceItem key={service.id} item={service} />
                                    ))
                                }
                            </ul>
                        )
                    }
                </div>
                <p className="mt-10 sm:text-lg	text-base font-semibold leading-7 text-gray-900">Recent incident</p>
                <IncidentsSection />
            </div>
        </div >
    )
}

export default ServicesSection;
