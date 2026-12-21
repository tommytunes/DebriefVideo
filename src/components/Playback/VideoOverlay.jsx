import { useVideo } from '../../contexts/VideoContext';
import { useState } from 'react';
import TelemetrySelection from '../PlayerOptions/TelemetrySelection';
import { findTelemetryData } from '../../utils/FindTelemetryData';


const VideoOverlay = ({absoluteTime}) => {
    const { state } = useVideo();
   
    return (
        <>
        { state.dataGroups.length > 0 &&
            <div className='absolute top-2 left-2 bottom-2 flex flex-col flex-wrap gap-2'>
            {state.dataGroups.filter(g => g.type === 'wind' ).map(group => {
                const tel = group.data.telemetry;
                if (!tel?.length || absoluteTime < Number(tel[0].timestamp) || absoluteTime > Number(tel.at(-1).timestamp)) return null;
                const data = findTelemetryData(tel, absoluteTime);
                return (
                    <div key={group.id} className="bg-gray-500/60 text-white text-xl font-bold px-2 py-1 rounded">
                        <p>TWS: {data.windSpeed.toFixed(1)}</p>
                        <p>TWD: {data.windDirection.toFixed(0)}°</p>
                    </div>
                );
            })}
            {state.dataGroups.map((group) => {
                // null = field absent from file, so TelemetrySelection hides the option
                const has = (key) => group.data?.telemetry?.some(d => d[key] != null) ? true : null;
                const [telemetry, setTelemetry] = useState(() => ({speed: true, heel: true, heading: true, pitch: true,
                    heartRate: has('heartRate'), load: has('load')}))
                if (!group.show) return;
                if (group.type === 'mark' || group.type === 'wind') return;
                const data = findTelemetryData(group.data.telemetry, absoluteTime);
                if (data === null) return;
                
                return ( 
                        <div key={group.id} className="bg-gray-500/60 text-white text-xl font-bold px-2 py-1 rounded">
                            <div className='flex flex-row justify-between'>
                                <p>{group.name}</p>
                                <TelemetrySelection state={telemetry} setState={setTelemetry}/>
                            </div>
                        {telemetry.speed && <p>Speed: {data.speed != null ? data.speed.toFixed(1): setTelemetry({...telemetry, speed: false})} </p>}
                        {telemetry.heel && <p>Heel: {data.heel != null ? data.heel.toFixed(1): setTelemetry({...telemetry, heel: false})}</p>}
                        {telemetry.heading && <p>Heading: {data.heading != null ? data.heading.toFixed(0): setTelemetry({...telemetry, heading: false})}</p>}
                        {telemetry.pitch && <p>Pitch: {data.pitch != null ? data.pitch.toFixed(1): setTelemetry({...telemetry, pitch: false})}</p>}
                        {telemetry.heartRate && <p>BPM: {data.heartRate != null ? data.heartRate.toFixed(0) : '--'}</p>}
                        {telemetry.load &&<p>Load: {data.load != null ? data.load.toFixed(0) : '--'}</p>}
                        </div>
                )
            })}    
            </div>
        }
        </>
    );
}

export default VideoOverlay;