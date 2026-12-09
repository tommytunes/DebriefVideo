import { useVideo } from "../../contexts/VideoContext";

const GroupSelection = ({groups, type, label}) => {

    const { state, dispatch } = useVideo();

    const handleOnChange1 = (e) => {dispatch({type: type[0], payload: e.target.value})};
    const handleOnChange2 = (e) => {dispatch({type: type[1], payload: e.target.value})};
    const handleOnChange3 = (e) => {dispatch({type: type[2], payload: e.target.value})};

    return(
        <div className="flex flex-col z-20">
        <div className="p-2">
            <label>
                Choose Source 1: 
                <select value={state.groupIdVideo1} onChange={handleOnChange1}>
                    <option value="">-- Select --</option>
                    {groups.length === 0 ? 
                    <option>No {label} Group Created</option> :
                    groups.map( group => (
                        <option key={group.id} value={group.id}>{group.name}</option>
                    ))}
                    <option key={"map"} value="map">Boat Track</option>
                    <option key={"graph"} value="graph">Telemetry Graphs</option>
                    <option key={"notes"} value="notes">Notes</option>
                </select>
            </label>
            </div>

            <div className="p-2">
                <label>
                Choose Source 2: 
                    <select value={state.groupIdVideo2} onChange={handleOnChange2}>
                        <option value="">-- Select --</option>
                        {groups.length === 0 ? 
                        <option>No {label} Group Created</option> :
                        groups.map( group => (
                            <option key={group.id} value={group.id}>{group.name}</option>
                        ))}
                        <option key={"map"} value="map">Boat Track</option>
                        <option key={"graph"} value="graph">Telemetry Graphs</option>
                        <option key={"notes"} value="notes">Notes</option>
                    </select>
                </label>
            </div>

            <div className="p-2">
                <label>
                Choose Source 3:
                    <select value={state.groupIdVideo3} onChange={handleOnChange3}>
                        <option value="">-- Select --</option>
                        {groups.length === 0 ? 
                        <option>No {label} Group Created</option> :
                        groups.map( group => (
                            <option key={group.id} value={group.id}>{group.name}</option>
                        ))}
                        <option key={"map"} value="map">Boat Track</option>
                        <option key={"graph"} value="graph">Telemetry Graphs</option>
                        <option key={"notes"} value="notes">Notes</option>
                    </select>
                </label>
            </div>
            </div> 
    );
};

export default GroupSelection;